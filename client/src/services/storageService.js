// LocalStorage User-Isolated Persistence Service for CareerCraft AI

const BASE_KEYS = {
  USER: 'careercraft_user',
  TOKEN: 'careercraft_jwt_token',
  SETTINGS: 'careercraft_settings',
  THEME: 'careercraft_theme',
};

// Helper to get user-scoped key to guarantee strict isolation in browser storage
const getUserKey = (prefix) => {
  try {
    const rawUser = localStorage.getItem(BASE_KEYS.USER);
    if (rawUser) {
      const user = JSON.parse(rawUser);
      if (user?.id) {
        return `careercraft_${prefix}_${user.id}`;
      }
    }
  } catch (e) {
    // fallback
  }
  return `careercraft_${prefix}`;
};

export const storageService = {
  // Initialize minimal global settings
  initialize() {
    const key = getUserKey('settings');
    if (!localStorage.getItem(key)) {
      localStorage.setItem(
        key,
        JSON.stringify({
          darkMode: false,
          emailNotifications: true,
          publicPortfolio: true,
          profileVisibility: 'public',
        })
      );
    }
  },

  // Auth & User Management (Strictly dynamic)
  getUser() {
    const user = localStorage.getItem(BASE_KEYS.USER);
    if (!user) return null;
    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  },

  setUser(user) {
    if (user) {
      localStorage.setItem(BASE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(BASE_KEYS.USER);
    }
  },

  getToken() {
    return localStorage.getItem(BASE_KEYS.TOKEN) || sessionStorage.getItem(BASE_KEYS.TOKEN) || null;
  },

  setToken(token, rememberMe = true) {
    localStorage.removeItem(BASE_KEYS.TOKEN);
    sessionStorage.removeItem(BASE_KEYS.TOKEN);
    if (token) {
      if (rememberMe) {
        localStorage.setItem(BASE_KEYS.TOKEN, token);
      } else {
        sessionStorage.setItem(BASE_KEYS.TOKEN, token);
      }
    }
  },

  clearAuth() {
    localStorage.removeItem(BASE_KEYS.USER);
    localStorage.removeItem(BASE_KEYS.TOKEN);
    sessionStorage.removeItem(BASE_KEYS.TOKEN);
  },

  // User Profile
  getProfile() {
    const key = getUserKey('profile');
    const data = localStorage.getItem(key);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    }
    const currentUser = this.getUser();
    return {
      personalInfo: {
        fullName: currentUser?.name || '',
        title: '',
        email: currentUser?.email || '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: '',
        avatar: '',
      },
      careerInfo: {
        objective: '',
        summary: '',
        targetRole: 'Software Developer',
        careerInterests: [],
      },
      education: [],
      skills: {
        technical: [],
        soft: [],
        tools: [],
        languages: [],
        frameworks: [],
        databases: [],
      },
      experience: [],
      projects: [],
      certifications: [],
      achievements: [],
      languages: [],
      interests: [],
    };
  },

  saveProfile(profile) {
    const key = getUserKey('profile');
    localStorage.setItem(key, JSON.stringify(profile));
    return profile;
  },

  resetProfileToEmpty() {
    const currentUser = this.getUser();
    const clean = {
      personalInfo: {
        fullName: currentUser?.name || '',
        title: '',
        email: currentUser?.email || '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: '',
        avatar: '',
      },
      careerInfo: {
        objective: '',
        summary: '',
        targetRole: '',
        careerInterests: [],
      },
      education: [],
      skills: { technical: [] },
      experience: [],
      projects: [],
      certifications: [],
      achievements: [],
      languages: [],
      interests: [],
    };
    return this.saveProfile(clean);
  },

  // Resumes
  getResumes() {
    const key = getUserKey('resumes');
    const data = localStorage.getItem(key);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveResumes(resumes) {
    const key = getUserKey('resumes');
    localStorage.setItem(key, JSON.stringify(resumes || []));
  },

  getResumeById(id) {
    const resumes = this.getResumes();
    return resumes.find((r) => r.id === id || r._id === id) || null;
  },

  saveResume(resume) {
    const resumes = this.getResumes();
    const resumeId = resume.id || resume._id;
    const existingIndex = resumes.findIndex((r) => (r.id && r.id === resumeId) || (r._id && r._id === resumeId));
    const updatedResume = {
      ...resume,
      id: resumeId || `res-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) {
      resumes[existingIndex] = updatedResume;
    } else {
      resumes.unshift(updatedResume);
    }
    this.saveResumes(resumes);
    return updatedResume;
  },

  deleteResume(id) {
    const resumes = this.getResumes().filter((r) => r.id !== id && r._id !== id);
    this.saveResumes(resumes);
    return true;
  },

  deleteAllResumes() {
    this.saveResumes([]);
    return true;
  },

  duplicateResume(id) {
    const target = this.getResumeById(id);
    if (!target) return null;
    const copy = {
      ...target,
      id: `res-${Date.now()}`,
      title: `${target.title || 'Resume'} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    delete copy._id;
    const resumes = this.getResumes();
    resumes.unshift(copy);
    this.saveResumes(resumes);
    return copy;
  },

  // Cover Letters
  getCoverLetters() {
    const key = getUserKey('cover_letters');
    const data = localStorage.getItem(key);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveCoverLetters(letters) {
    const key = getUserKey('cover_letters');
    localStorage.setItem(key, JSON.stringify(letters || []));
  },

  getCoverLetterById(id) {
    const letters = this.getCoverLetters();
    return letters.find((l) => l.id === id || l._id === id) || null;
  },

  saveCoverLetter(letter) {
    const letters = this.getCoverLetters();
    const letterId = letter.id || letter._id;
    const existingIndex = letters.findIndex((l) => (l.id && l.id === letterId) || (l._id && l._id === letterId));
    const updated = {
      ...letter,
      id: letterId || `cl-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) {
      letters[existingIndex] = updated;
    } else {
      letters.unshift(updated);
    }
    this.saveCoverLetters(letters);
    return updated;
  },

  deleteCoverLetter(id) {
    const letters = this.getCoverLetters().filter((l) => l.id !== id && l._id !== id);
    this.saveCoverLetters(letters);
    return true;
  },

  deleteAllCoverLetters() {
    this.saveCoverLetters([]);
    return true;
  },

  // Portfolio Settings
  getPortfolioSettings() {
    const key = getUserKey('portfolio');
    const data = localStorage.getItem(key);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  },

  savePortfolioSettings(settings) {
    const key = getUserKey('portfolio');
    localStorage.setItem(key, JSON.stringify(settings));
    return settings;
  },

  // Job Matches / Saved Analysis
  getJobMatches() {
    const key = getUserKey('job_matches');
    const data = localStorage.getItem(key);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveJobMatch(match) {
    const matches = this.getJobMatches();
    const record = {
      ...match,
      id: match.id || `jm-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    matches.unshift(record);
    const key = getUserKey('job_matches');
    localStorage.setItem(key, JSON.stringify(matches));
    return record;
  },

  deleteJobMatch(id) {
    const matches = this.getJobMatches().filter((m) => m.id !== id);
    const key = getUserKey('job_matches');
    localStorage.setItem(key, JSON.stringify(matches));
    return true;
  },

  deleteAllJobMatches() {
    const key = getUserKey('job_matches');
    localStorage.setItem(key, JSON.stringify([]));
    return true;
  },

  // Settings (scoped per user)
  getSettings() {
    const key = getUserKey('settings');
    const data = localStorage.getItem(key);
    const defaults = {
      darkMode: false,
      emailNotifications: true,
      publicPortfolio: true,
      profileVisibility: 'public',
    };
    if (!data) return defaults;
    try {
      return { ...defaults, ...JSON.parse(data) };
    } catch {
      return defaults;
    }
  },

  saveSettings(settings) {
    const key = getUserKey('settings');
    localStorage.setItem(key, JSON.stringify(settings));
    return settings;
  },

  // Career Recommendations & Saved Roles (scoped per user)
  getSavedRoles() {
    const key = getUserKey('saved_roles');
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  toggleSavedRole(roleId) {
    const key = getUserKey('saved_roles');
    const saved = this.getSavedRoles();
    const updated = saved.includes(roleId)
      ? saved.filter((id) => id !== roleId)
      : [...saved, roleId];
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  },

  isRoleSaved(roleId) {
    return this.getSavedRoles().includes(roleId);
  },

  // Roadmap Progress (completed tasks, scoped per user)
  getCompletedTasks(roleId) {
    const key = getUserKey(`roadmap_${roleId}`);
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  toggleCompletedTask(roleId, taskId) {
    const key = getUserKey(`roadmap_${roleId}`);
    const tasks = this.getCompletedTasks(roleId);
    const updated = tasks.includes(taskId)
      ? tasks.filter((id) => id !== taskId)
      : [...tasks, taskId];
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  },

  // Skill Progress Tracking (learning / completed, scoped per user)
  getSkillProgress(roleId) {
    const key = getUserKey(`skill_progress_${roleId}`);
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? JSON.parse(data) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  },

  setSkillStatus(roleId, skillName, status) {
    const key = getUserKey(`skill_progress_${roleId}`);
    const current = this.getSkillProgress(roleId);
    const updated = { ...current, [skillName]: status };
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  },

  // Last Analyzed Timestamp (scoped per user)
  getLastAnalyzed(roleId) {
    const key = getUserKey(`last_analyzed_${roleId}`);
    return localStorage.getItem(key) || null;
  },

  setLastAnalyzed(roleId, timestamp = new Date().toISOString()) {
    const key = getUserKey(`last_analyzed_${roleId}`);
    localStorage.setItem(key, timestamp);
    return timestamp;
  },

  // Region Preference (scoped per user)
  getRegionPreference() {
    const key = getUserKey('region_pref');
    return localStorage.getItem(key) || 'IN';
  },

  setRegionPreference(region) {
    const key = getUserKey('region_pref');
    localStorage.setItem(key, region);
    return region;
  },
};
