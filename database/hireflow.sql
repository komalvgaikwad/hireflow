-- ============================================================
-- HireFlow Recruitment Management Portal — Database
-- Import via phpMyAdmin | All passwords: password123
-- ============================================================
CREATE DATABASE IF NOT EXISTS hireflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hireflow;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL, email VARCHAR(255) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL,
  role ENUM('admin','hr_manager','recruiter','candidate') DEFAULT 'candidate',
  phone VARCHAR(20) NULL, avatar VARCHAR(255) NULL, is_active TINYINT(1) DEFAULT 1,
  email_verified_at TIMESTAMP NULL, remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE personal_access_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id BIGINT UNSIGNED NOT NULL, name VARCHAR(255) NOT NULL, token VARCHAR(64) UNIQUE NOT NULL,
  abilities TEXT NULL, last_used_at TIMESTAMP NULL, expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, INDEX tokenable (tokenable_type, tokenable_id)
);

CREATE TABLE departments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
  description TEXT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE job_categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
  icon VARCHAR(50) DEFAULT 'bi-briefcase', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE jobs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  posted_by BIGINT UNSIGNED NOT NULL, department_id INT UNSIGNED NULL, category_id INT UNSIGNED NULL,
  title VARCHAR(255) NOT NULL, slug VARCHAR(255) UNIQUE NOT NULL, description LONGTEXT NULL,
  requirements JSON NULL, responsibilities JSON NULL, skills_required VARCHAR(1000) NULL,
  type ENUM('full_time','part_time','contract','internship','remote') DEFAULT 'full_time',
  experience_min INT DEFAULT 0, experience_max INT DEFAULT 0,
  salary_min DECIMAL(10,2) NULL, salary_max DECIMAL(10,2) NULL,
  location VARCHAR(255) NULL, vacancies INT DEFAULT 1,
  is_published TINYINT(1) DEFAULT 0, is_active TINYINT(1) DEFAULT 1,
  application_deadline DATE NULL, total_applications INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (category_id) REFERENCES job_categories(id) ON DELETE SET NULL
);

CREATE TABLE candidate_profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
  headline VARCHAR(255) NULL, summary TEXT NULL, resume_url VARCHAR(500) NULL,
  resume_original_name VARCHAR(255) NULL, linkedin_url VARCHAR(500) NULL,
  github_url VARCHAR(500) NULL, portfolio_url VARCHAR(500) NULL,
  current_company VARCHAR(255) NULL, current_role VARCHAR(255) NULL,
  total_experience_years INT DEFAULT 0, skills TEXT NULL, education TEXT NULL,
  notice_period_days INT DEFAULT 30, expected_salary DECIMAL(10,2) NULL,
  current_location VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_candidate_user (user_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE applications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, job_id BIGINT UNSIGNED NOT NULL,
  candidate_id BIGINT UNSIGNED NOT NULL, recruiter_id BIGINT UNSIGNED NULL,
  stage ENUM('applied','screening','phone_screen','technical','interview','hr_round','offer','hired','rejected','withdrawn') DEFAULT 'applied',
  status ENUM('active','inactive') DEFAULT 'active', cover_letter TEXT NULL,
  resume_url VARCHAR(500) NULL, resume_original_name VARCHAR(255) NULL,
  source ENUM('direct','linkedin','naukri','indeed','referral','walk_in','other') DEFAULT 'direct',
  referral_name VARCHAR(255) NULL, screening_score INT NULL,
  recruiter_notes TEXT NULL, rejection_reason TEXT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, last_stage_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_application (job_id, candidate_id),
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE application_notes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, application_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL, note TEXT NOT NULL, is_private TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE interviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, application_id BIGINT UNSIGNED NOT NULL,
  job_id BIGINT UNSIGNED NOT NULL, candidate_id BIGINT UNSIGNED NOT NULL,
  interviewer_id BIGINT UNSIGNED NULL, scheduled_by BIGINT UNSIGNED NULL,
  round_number INT DEFAULT 1, round_name VARCHAR(100) DEFAULT 'Technical Round',
  type ENUM('phone','video','in_person','technical','hr') DEFAULT 'video',
  scheduled_at DATETIME NOT NULL, duration_minutes INT DEFAULT 60,
  location_or_link VARCHAR(500) NULL,
  status ENUM('scheduled','confirmed','completed','cancelled','no_show') DEFAULT 'scheduled',
  feedback TEXT NULL, rating TINYINT NULL,
  outcome ENUM('proceed','reject','hold','hired') NULL,
  candidate_confirmed TINYINT(1) DEFAULT 0, reminder_sent TINYINT(1) DEFAULT 0, notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (interviewer_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (scheduled_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE offer_letters (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, application_id BIGINT UNSIGNED NOT NULL,
  candidate_id BIGINT UNSIGNED NOT NULL, job_id BIGINT UNSIGNED NOT NULL,
  generated_by BIGINT UNSIGNED NULL, offer_number VARCHAR(50) UNIQUE NOT NULL,
  designation VARCHAR(255) NOT NULL, department VARCHAR(100) NULL,
  joining_date DATE NULL, salary_ctc DECIMAL(12,2) NOT NULL,
  salary_breakup JSON NULL, probation_months INT DEFAULT 6,
  work_location VARCHAR(255) NULL, employment_type VARCHAR(50) DEFAULT 'Full-Time',
  additional_terms TEXT NULL,
  status ENUM('draft','sent','accepted','rejected','expired') DEFAULT 'draft',
  pdf_url VARCHAR(500) NULL, sent_at TIMESTAMP NULL, responded_at TIMESTAMP NULL,
  expires_at DATE NULL, candidate_response TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE email_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, to_email VARCHAR(255) NOT NULL,
  to_name VARCHAR(255) NULL, type VARCHAR(100) NOT NULL, subject VARCHAR(255) NOT NULL,
  status ENUM('sent','failed','queued') DEFAULT 'queued',
  error_message TEXT NULL, sent_at TIMESTAMP NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
  type VARCHAR(100) NOT NULL, title VARCHAR(255) NOT NULL, body TEXT NULL,
  is_read TINYINT(1) DEFAULT 0, data JSON NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================ SEED DATA (password: password123)
INSERT INTO users (name,email,password,role,phone,email_verified_at) VALUES
('Admin User',      'admin@hireflow.com',      '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','admin',      '9000000001',NOW()),
('Komal Gaikwad',   'hr@hireflow.com',          '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','hr_manager',  '9000000002',NOW()),
('Rahul Sharma',    'recruiter@hireflow.com',   '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','recruiter',   '9000000003',NOW()),
('Priya Candidate', 'candidate@hireflow.com',   '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','candidate',   '9876543210',NOW()),
('Amit Desai',      'amit@hireflow.com',        '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','candidate',   '9876543211',NOW()),
('Sneha Patil',     'sneha@hireflow.com',       '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','candidate',   '9876543212',NOW()),
('Vikram Recruiter','vikram@hireflow.com',      '$2y$10$TKh8H1.PfQx37YgCzwiKb.KjNyWgaHb9cbcoQgdIVFlYg7B77bqiW','recruiter',   '9000000004',NOW());

INSERT INTO departments (name,description) VALUES
('Engineering','Software development and infrastructure'),
('Product','Product management and design'),('Marketing','Growth, content and brand'),
('Sales','Business development and sales'),('Human Resources','People operations and culture'),
('Finance','Accounting, finance and compliance'),('Operations','Operations and process management');

INSERT INTO job_categories (name,icon) VALUES
('Software Development','bi-code-slash'),('Product Management','bi-kanban'),
('Data & Analytics','bi-graph-up'),('Design & UX','bi-palette'),
('Marketing','bi-megaphone'),('Sales','bi-bag'),('HR & Operations','bi-people'),('Finance','bi-currency-rupee');

INSERT INTO jobs (posted_by,department_id,category_id,title,slug,description,requirements,responsibilities,skills_required,type,experience_min,experience_max,salary_min,salary_max,location,vacancies,is_published,application_deadline) VALUES
(2,1,1,'Senior PHP Developer','senior-php-developer',
'We are looking for an experienced Senior PHP Developer to join our fast-growing engineering team. You will build and maintain scalable web applications, lead code reviews, and mentor junior developers.',
'["5+ years of PHP development","Strong Laravel framework knowledge","MySQL database design","REST API development","Git version control"]',
'["Design and develop high-performance PHP applications","Lead code reviews","Mentor junior developers","Collaborate with product and design teams","Write unit and integration tests"]',
'PHP,Laravel,MySQL,REST API,Git,PHPUnit,Redis','full_time',5,8,1200000,1800000,'Pune, Maharashtra',2,1,'2026-07-31'),

(2,1,1,'React.js Frontend Developer','reactjs-frontend-developer',
'Build modern, responsive user interfaces for our SaaS platform used by thousands of businesses.',
'["3+ years of React.js experience","Strong JavaScript ES6+ knowledge","Experience with hooks, context API","REST API integration with Axios"]',
'["Build dynamic React.js components","Integrate with Laravel REST APIs","Optimise frontend performance","Collaborate with designers"]',
'React.js,JavaScript,HTML5,CSS3,Bootstrap,Axios,Git','full_time',3,6,800000,1400000,'Pune, Maharashtra',3,1,'2026-07-15'),

(3,1,1,'Node.js Backend Developer','nodejs-backend-developer',
'Build high-performance microservices and real-time features for our platform.',
'["3+ years Node.js experience","Express.js","MongoDB or MySQL","JWT authentication"]',
'["Build scalable Node.js microservices","Design REST APIs","Real-time features with Socket.io","Database optimisation"]',
'Node.js,Express.js,MySQL,MongoDB,JWT,Socket.io','full_time',3,7,900000,1500000,'Mumbai, Maharashtra',2,1,'2026-08-15'),

(2,2,2,'Product Manager','product-manager',
'Drive product vision and strategy for our recruitment platform.',
'["4+ years in product management","Experience with B2B SaaS","Strong analytical skills","Technical background preferred"]',
'["Define product roadmap","Write product specifications","Track product metrics","Stakeholder communication"]',
'Product Strategy,Agile,JIRA,Analytics,Figma,SQL','full_time',4,8,1500000,2500000,'Bangalore, Karnataka',1,1,'2026-07-30'),

(3,4,6,'Business Development Executive','business-development-executive',
'Drive revenue growth by identifying new clients and closing deals for our HR technology solutions.',
'["2+ years in B2B sales","HR tech or SaaS experience preferred","CRM experience"]',
'["Generate leads","Conduct product demos","Close deals and meet monthly targets"]',
'B2B Sales,CRM,Lead Generation,Negotiation,Communication','full_time',2,5,600000,1000000,'Delhi NCR',4,1,'2026-08-31'),

(2,1,3,'Data Analyst','data-analyst',
'Analyse recruitment data, build dashboards, and provide insights that improve hiring outcomes.',
'["2+ years data analysis","SQL proficiency","Python or R","Power BI or Tableau"]',
'["Analyse recruitment metrics","Build dashboards","Provide data-driven recommendations"]',
'SQL,Python,Power BI,Excel,Statistics','full_time',2,5,700000,1200000,'Pune, Maharashtra',1,1,'2026-07-20'),

(3,1,1,'Junior PHP Developer','junior-php-developer',
'Great opportunity for freshers to kickstart their PHP career.',
'["0-2 years PHP experience","Basic MySQL knowledge","Willingness to learn"]',
'["Assist in PHP development","Fix bugs","Learn best practices"]',
'PHP,MySQL,HTML,CSS,JavaScript','full_time',0,2,300000,500000,'Pune, Maharashtra',5,1,'2026-09-30');

INSERT INTO candidate_profiles (user_id,headline,summary,current_company,current_role,total_experience_years,skills,notice_period_days,expected_salary,current_location) VALUES
(4,'Senior PHP Developer | Laravel Expert','Experienced PHP developer with 6 years building enterprise web applications.','TechCorp Pvt Ltd','Software Developer',6,'PHP,Laravel,MySQL,JavaScript,REST API,Git,CodeIgniter',30,1400000,'Pune, Maharashtra'),
(5,'React Developer | Frontend Specialist','Frontend developer with 4 years of experience in React.js.','StartupXYZ','Frontend Developer',4,'React.js,JavaScript,TypeScript,HTML,CSS,Bootstrap,Redux',15,1200000,'Mumbai, Maharashtra'),
(6,'Full Stack Developer | Node.js + React','Full stack developer with Node.js and React.js experience.','Freelance','Full Stack Developer',3,'Node.js,React.js,MySQL,MongoDB,Express.js,Docker',7,1000000,'Bangalore, Karnataka');

INSERT INTO applications (job_id,candidate_id,recruiter_id,stage,cover_letter,source,screening_score,recruiter_notes,applied_at,last_stage_changed_at) VALUES
(1,4,3,'technical','I have 6 years of PHP and Laravel experience. Built enterprise mortgage and real-estate platforms.','direct',85,'Strong PHP background. Good cultural fit. Schedule technical round.',NOW()-INTERVAL 10 DAY,NOW()-INTERVAL 6 DAY),
(1,5,3,'screening','Quick learner. Primary stack is React but have PHP experience.','linkedin',55,'Primarily frontend. PHP experience limited.',NOW()-INTERVAL 8 DAY,NOW()-INTERVAL 7 DAY),
(2,5,3,'hr_round','React.js is my primary stack. 4 years building SPAs with REST APIs.','direct',92,'Excellent React skills. Strong portfolio. Proceeding to HR round.',NOW()-INTERVAL 12 DAY,NOW()-INTERVAL 3 DAY),
(2,6,3,'interview','Full-stack developer with React.js and backend experience.','naukri',78,'Good skills. Has both frontend and backend experience.',NOW()-INTERVAL 7 DAY,NOW()-INTERVAL 4 DAY),
(3,6,7,'offer','Node.js is my primary expertise. Built microservices and real-time systems.','direct',88,'Excellent Node.js skills. Technical round cleared.',NOW()-INTERVAL 15 DAY,NOW()-INTERVAL 5 DAY),
(7,4,3,'applied','Eager to apply my PHP experience.','direct',NULL,NULL,NOW()-INTERVAL 1 DAY,NOW()-INTERVAL 1 DAY),
(1,4,3,'rejected','Excited about this opportunity.','direct',30,'Too junior for senior role.',NOW()-INTERVAL 3 DAY,NOW()-INTERVAL 2 DAY);

INSERT INTO application_notes (application_id,user_id,note,is_private) VALUES
(1,3,'Candidate has strong Laravel experience. References from current employer confirm good performance.',1),
(1,2,'Technical assessment scheduled for next Tuesday. Ensure interviewer has reviewed resume.',1),
(3,3,'Portfolio is excellent. React.js skills are exactly what we need.',1),
(5,7,'Node.js microservices experience is exactly what the team needs. Recommend for hire.',1);

INSERT INTO interviews (application_id,job_id,candidate_id,interviewer_id,scheduled_by,round_number,round_name,type,scheduled_at,duration_minutes,location_or_link,status,candidate_confirmed) VALUES
(1,1,4,3,2,1,'Technical Assessment','video',NOW()+INTERVAL 2 DAY,90,'https://meet.google.com/hireflow-tech-001','scheduled',1),
(3,2,5,2,2,2,'HR Discussion','video',NOW()+INTERVAL 1 DAY,45,'https://meet.google.com/hireflow-hr-002','scheduled',1),
(4,2,6,3,2,1,'Technical Round','video',NOW()+INTERVAL 3 DAY,60,'https://meet.google.com/hireflow-tech-003','scheduled',0),
(5,3,6,7,2,1,'Final Discussion','video',NOW()-INTERVAL 5 DAY,60,'https://meet.google.com/hireflow-final-004','completed','Excellent candidate. Highly recommend.');

UPDATE interviews SET feedback='Excellent candidate. Strong Node.js expertise. Highly recommend.',rating=5,outcome='hired' WHERE id=4;

INSERT INTO offer_letters (application_id,candidate_id,job_id,generated_by,offer_number,designation,department,joining_date,salary_ctc,salary_breakup,probation_months,work_location,employment_type,status,expires_at,sent_at) VALUES
(5,6,3,2,'HF-OFFER-2026-001','Node.js Backend Developer','Engineering',DATE_ADD(CURDATE(),INTERVAL 30 DAY),1200000,
JSON_OBJECT('basic',50000,'hra',20000,'special_allowance',15000,'pf',6000,'medical',1250,'total_monthly',92250,'annual_ctc',1200000),
6,'Pune, Maharashtra','Full-Time','sent',DATE_ADD(CURDATE(),INTERVAL 7 DAY),NOW()-INTERVAL 3 DAY);

INSERT INTO notifications (user_id,type,title,body,data) VALUES
(4,'application_received','Application Submitted','Your application for Senior PHP Developer has been received.',JSON_OBJECT('job_id',1)),
(4,'stage_changed','Application Update','Your application moved to Technical stage.',JSON_OBJECT('job_id',1,'stage','technical')),
(5,'stage_changed','Application Update','Your React.js application is now in HR Round.',JSON_OBJECT('job_id',2,'stage','hr_round')),
(6,'offer_received','Offer Letter Received!','Congratulations! You received an offer for Node.js Backend Developer.',JSON_OBJECT('job_id',3,'offer_id',1)),
(3,'new_application','New Application','Priya Candidate applied for Senior PHP Developer.',JSON_OBJECT('job_id',1,'candidate_id',4)),
(2,'interview_scheduled','Interview Scheduled','Technical interview scheduled for Priya Candidate.',JSON_OBJECT('interview_id',1));

INSERT INTO email_logs (to_email,to_name,type,subject,status,sent_at) VALUES
('candidate@hireflow.com','Priya Candidate','application_received','Application Received — Senior PHP Developer','sent',NOW()-INTERVAL 10 DAY),
('candidate@hireflow.com','Priya Candidate','stage_changed','Update on Your Application','sent',NOW()-INTERVAL 6 DAY),
('sneha@hireflow.com','Sneha Patil','offer_letter','Offer Letter — Node.js Backend Developer at HireFlow','sent',NOW()-INTERVAL 3 DAY);
