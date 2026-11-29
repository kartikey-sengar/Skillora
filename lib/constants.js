// Application constants

export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
};

export const ACCOUNT_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  REJECTED: 'rejected',
};

export const CAPABILITY_TIERS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert',
};

export const CAPABILITY_TIER_ORDER = ['beginner', 'intermediate', 'advanced', 'expert'];

export const BID_STATUS = {
  PENDING: 'pending',
  SHORTLISTED: 'shortlisted',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

export const PROJECT_STATUS = {
  ALLOCATED: 'allocated',
  IN_PROGRESS: 'in-progress',
  SUBMITTED_FOR_REVIEW: 'submitted-for-review',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const EARNING_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

export const OPPORTUNITY_STATUS = {
  OPEN: 'open',
  CLOSED: 'closed',
  DRAFT: 'draft',
  FILLED: 'filled',
};

export const TRAINING_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
  DRAFT: 'draft',
};

export const TRAINING_PROGRESS_STATUS = {
  NOT_STARTED: 'not-started',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
};

export const ACADEMIC_EVENT_TYPES = {
  EXAMINATION: 'examination',
  INTERNAL_EXAM: 'internal-exam',
  PRACTICAL_EXAM: 'practical-exam',
  ACADEMIC_BREAK: 'academic-break',
  RESTRICTED: 'restricted',
};

export const NOTIFICATION_TYPES = {
  ACCOUNT: 'account',
  BID: 'bid',
  PROJECT: 'project',
  EARNING: 'earning',
  OPPORTUNITY: 'opportunity',
  TRAINING: 'training',
  HOURS: 'hours',
  ACADEMIC: 'academic',
  SYSTEM: 'system',
};

export const NOTIFICATIONS_UPDATED_EVENT = 'skillora:notifications-updated';

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Chemical Engineering',
  'Biotechnology',
  'Business Administration',
  'Commerce',
  'Arts & Humanities',
  'Science',
  'Other',
];

export const ACADEMIC_YEARS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'Post Graduate',
];

export const OPPORTUNITY_CATEGORIES = [
  'Web Development',
  'Mobile Development',
  'UI/UX Design',
  'Data Analysis',
  'Machine Learning',
  'Content Writing',
  'Digital Marketing',
  'Graphic Design',
  'Video Editing',
  'Photography',
  'Translation',
  'Research',
  'Tutoring',
  'Other',
];

export const TRAINING_CATEGORIES = [
  'Programming',
  'Web Development',
  'Mobile Development',
  'Design',
  'Data Science',
  'Communication',
  'Business',
  'Marketing',
  'Other',
];

export const DIFFICULTY_LEVELS = ['beginner', 'intermediate', 'advanced'];

export const DEFAULT_WEEKLY_HOUR_LIMIT = 15;

export const SKILLS_LIST = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby',
  'React', 'Next.js', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Django', 'Flask',
  'MongoDB', 'MySQL', 'PostgreSQL', 'Firebase', 'REST API', 'GraphQL',
  'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap', 'SASS',
  'UI/UX Design', 'Figma', 'Adobe XD', 'Photoshop', 'Illustrator',
  'React Native', 'Flutter', 'iOS', 'Android',
  'Machine Learning', 'Data Analysis', 'TensorFlow', 'PyTorch',
  'Content Writing', 'SEO', 'Digital Marketing', 'Social Media',
  'Video Editing', 'Photography', 'Graphic Design',
  'Excel', 'PowerPoint', 'Word', 'Google Suite',
  'Communication', 'Project Management', 'Leadership',
];

export const PAGINATION_LIMIT = 10;
