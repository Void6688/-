-- 创建数据库
CREATE DATABASE IF NOT EXISTS student_score_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE student_score_system;

-- 注意：表会由 Sequelize 自动创建，这个脚本只是用于手动创建数据库
-- 如果需要手动创建表，请参考以下结构：

-- 用户表
-- CREATE TABLE IF NOT EXISTS users (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   username VARCHAR(50) NOT NULL UNIQUE,
--   password VARCHAR(255) NOT NULL,
--   role ENUM('admin', 'teacher', 'student') DEFAULT 'teacher',
--   real_name VARCHAR(50),
--   email VARCHAR(100),
--   phone VARCHAR(20),
--   status TINYINT DEFAULT 1,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );

-- 学生表
-- CREATE TABLE IF NOT EXISTS students (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   student_no VARCHAR(20) NOT NULL UNIQUE,
--   name VARCHAR(50) NOT NULL,
--   gender ENUM('男', '女') NOT NULL,
--   age INT,
--   class_name VARCHAR(50),
--   phone VARCHAR(20),
--   email VARCHAR(100),
--   address VARCHAR(255),
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );

-- 课程表
-- CREATE TABLE IF NOT EXISTS courses (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   course_no VARCHAR(20) NOT NULL UNIQUE,
--   course_name VARCHAR(100) NOT NULL,
--   credit DECIMAL(3,1) NOT NULL,
--   teacher VARCHAR(50),
--   semester VARCHAR(50),
--   description TEXT,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );

-- 成绩表
-- CREATE TABLE IF NOT EXISTS scores (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   student_id INT NOT NULL,
--   course_id INT NOT NULL,
--   score DECIMAL(5,2) NOT NULL,
--   semester VARCHAR(50),
--   exam_date DATE,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--   FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
--   FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
-- );
