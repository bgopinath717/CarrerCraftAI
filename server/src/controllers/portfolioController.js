import { createRequire } from 'module';
import mammoth from 'mammoth';
import { Portfolio } from '../models/Portfolio.js';
import { Profile } from '../models/Profile.js';
import { UserSettings } from '../models/UserSettings.js';
import { parseResumeToPortfolio } from '../services/resumePortfolioParser.js';

const require = createRequire(import.meta.url);
const pdfParsePkg = require('pdf-parse');

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const toCleanSlug = (raw, fallback = 'developer') => {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
};

export const getPublicPortfolio = async (req, res) => {
  try {
    const { slug } = req.params;
    if (!slug) {
      return res.status(404).json({ success: false, message: 'Portfolio slug not specified' });
    }

    const cleanSlug = slug.toLowerCase().trim();
    const portfolio = await Portfolio.findOne({ slug: cleanSlug });

    if (!portfolio || !portfolio.isPublic) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found or is currently set to private.',
      });
    }

    const settings = await UserSettings.findOne({ userId: portfolio.userId });
    if (settings && settings.profileVisibility === 'private') {
      return res.status(404).json({
        success: false,
        message: 'Portfolio is currently set to private.',
      });
    }

    const profile = await Profile.findOne({ userId: portfolio.userId });

    res.json({
      success: true,
      portfolioSettings: portfolio,
      profile: profile || null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPortfolioSettings = async (req, res) => {
  try {
    let portfolio = await Portfolio.findOne({ userId: req.user._id });

    if (!portfolio) {
      const baseSlug = toCleanSlug(req.user.name, 'developer');
      const slugSuffix = req.user._id.toString().slice(-4);
      const slug = `${baseSlug}-${slugSuffix}`;

      portfolio = await Portfolio.create({
        userId: req.user._id,
        slug,
        portfolioTitle: `${req.user.name}'s Portfolio`,
        theme: 'tech-blue',
        tagline: 'Software Developer',
        customBio: '',
        showContactForm: true,
        accentColor: '#146CA0',
        isPublic: true,
      });
    }

    res.json({ success: true, portfolioSettings: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePortfolioSettings = async (req, res) => {
  try {
    const updateData = { ...(req.body || {}) };
    delete updateData._id;
    delete updateData.id;
    delete updateData.userId;

    if (updateData.slug !== undefined) {
      if (typeof updateData.slug !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid portfolio slug format.' });
      }
      const cleanSlug = updateData.slug.toLowerCase().trim();
      if (!cleanSlug || !SLUG_REGEX.test(cleanSlug) || cleanSlug.length < 2 || cleanSlug.length > 72) {
        return res.status(400).json({
          success: false,
          message: 'Slug must use only lowercase letters, numbers, and hyphens (2-72 characters).',
        });
      }
      const existingSlug = await Portfolio.findOne({
        slug: cleanSlug,
        userId: { $ne: req.user._id },
      });
      if (existingSlug) {
        return res.status(400).json({
          success: false,
          message: 'This portfolio URL slug is already taken. Please choose another.',
        });
      }
      updateData.slug = cleanSlug;
    }

    const portfolio = await Portfolio.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, portfolioSettings: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePortfolio = async (req, res) => {
  try {
    const deleted = await Portfolio.findOneAndDelete({ userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Portfolio not found' });
    }
    res.json({ success: true, message: 'Portfolio deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const generatePortfolioFromResume = async (req, res) => {
  try {
    let extractedText = '';
    const file = req.file || (req.files && req.files[0]);
    let originalName = 'resume.txt';

    if (file) {
      originalName = (file.originalname || '').toLowerCase();
      const mime = file.mimetype || '';

      if (originalName.endsWith('.pdf') || mime.includes('pdf')) {
        try {
          if (typeof pdfParsePkg === 'function') {
            const pdfData = await pdfParsePkg(file.buffer);
            extractedText = pdfData.text || '';
          } else if (pdfParsePkg?.PDFParse) {
            const parser = new pdfParsePkg.PDFParse({ data: file.buffer });
            const parseResult = await parser.getText();
            extractedText = parseResult?.text || '';
            if (typeof parser.destroy === 'function') await parser.destroy();
          }
        } catch (pdfErr) {
          console.error('[Portfolio PDF Parse Error]:', pdfErr);
          return res.status(400).json({
            success: false,
            message: 'Unable to parse PDF document. Please check the file is not corrupted or password protected.',
          });
        }
      } else if (originalName.endsWith('.docx') || originalName.endsWith('.doc') || mime.includes('word')) {
        try {
          const docxData = await mammoth.extractRawText({ buffer: file.buffer });
          extractedText = docxData.value || '';
        } catch (docxErr) {
          console.error('[Portfolio DOCX Parse Error]:', docxErr);
          return res.status(400).json({
            success: false,
            message: 'Unable to parse Word document.',
          });
        }
      } else if (originalName.endsWith('.txt') || originalName.endsWith('.md') || mime === 'text/plain' || mime === 'text/markdown') {
        extractedText = file.buffer.toString('utf-8');
      } else {
        return res.status(400).json({
          success: false,
          message: 'Unsupported file type. Please upload a PDF, DOCX, TXT, or MD resume.',
        });
      }
    } else if (typeof req.body?.text === 'string') {
      extractedText = req.body.text;
    } else if (req.body?.resumeData) {
      extractedText = typeof req.body.resumeData === 'string'
        ? req.body.resumeData
        : JSON.stringify(req.body.resumeData);
    }

    if (!extractedText || extractedText.trim().length < 25) {
      return res.status(400).json({
        success: false,
        message: 'Unable to extract text from document. Please upload a readable PDF, DOCX, or text resume.',
      });
    }

    const parsedResult = await parseResumeToPortfolio(extractedText, originalName);
    const { profile: generatedProfile, portfolioSettings: generatedSettings } = parsedResult;
    let finalSettings = generatedSettings;

    if (req.user) {
      await Profile.findOneAndUpdate(
        { userId: req.user._id },
        {
          $set: {
            userId: req.user._id,
            personalInfo: generatedProfile.personalInfo,
            careerInfo: generatedProfile.careerInfo,
            education: generatedProfile.education,
            skills: generatedProfile.skills,
            experience: generatedProfile.experience,
            projects: generatedProfile.projects,
            certifications: generatedProfile.certifications || [],
            achievements: generatedProfile.achievements || [],
          },
        },
        { upsert: true, new: true }
      );

      // Guarantee collision-free slug per user
      const existingPortfolio = await Portfolio.findOne({ userId: req.user._id });
      const baseSlug = toCleanSlug(generatedSettings.slug || generatedProfile.personalInfo?.fullName || req.user.name, 'developer');
      let uniqueSlug = existingPortfolio?.slug || `${baseSlug}-${req.user._id.toString().slice(-4)}`;

      const collision = await Portfolio.findOne({ slug: uniqueSlug, userId: { $ne: req.user._id } });
      if (collision) {
        uniqueSlug = `${baseSlug}-${req.user._id.toString().slice(-6)}`;
      }

      const savedPortfolio = await Portfolio.findOneAndUpdate(
        { userId: req.user._id },
        {
          $set: {
            userId: req.user._id,
            slug: uniqueSlug,
            theme: generatedSettings.theme || 'tech-blue',
            tagline: generatedSettings.tagline,
            customBio: generatedSettings.customBio || generatedProfile.careerInfo.summary,
            showContactForm: true,
            accentColor: generatedSettings.accentColor || '#146CA0',
            isPublic: true,
          },
        },
        { upsert: true, new: true }
      );
      finalSettings = savedPortfolio;
    }

    const totalSkills =
      (generatedProfile.skills?.technical?.length || 0) +
      (generatedProfile.skills?.frameworks?.length || 0) +
      (generatedProfile.skills?.databases?.length || 0) +
      (generatedProfile.skills?.tools?.length || 0) +
      (generatedProfile.skills?.languages?.length || 0);

    res.json({
      success: true,
      profile: generatedProfile,
      portfolioSettings: finalSettings,
      atsAnalysis: parsedResult.atsAnalysis || null,
      stats: {
        skillsCount: totalSkills,
        projectsCount: generatedProfile.projects?.length || 0,
        experienceCount: generatedProfile.experience?.length || 0,
        educationCount: generatedProfile.education?.length || 0,
        certificationsCount: generatedProfile.certifications?.length || 0,
        achievementsCount: generatedProfile.achievements?.length || 0,
      },
      source: parsedResult.source,
      message: `Generated developer portfolio for ${generatedProfile.personalInfo.fullName}.`,
    });
  } catch (error) {
    console.error('[Portfolio Generator Error]:', error);
    res.status(500).json({
      success: false,
      message: process.env.NODE_ENV === 'production' ? 'Unable to generate portfolio right now.' : (error.message || 'Internal error generating portfolio from resume.'),
    });
  }
};
