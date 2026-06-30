USE mydorm;

-- Admin has a proper login_id separate from email
-- Password: admin123
INSERT INTO users (login_id, name, email, password_hash, role, is_default_password) VALUES
('ADMIN001', 'Dorm Admin', 'admin@mydorm.com', '$2a$10$MTvYvzYBPtFUMQZbo5ECVOwagrj78qakCgDutg5LHcKoW3lUtNHve', 'admin', FALSE);