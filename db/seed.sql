USE mydorm;

-- Password: admin123
INSERT INTO users (login_id, name, email, password_hash, role, is_default_password) VALUES
('ADMIN001', 'Dorm Admin', 'admin@mydorm.com', '$2a$10$MTvYvzYBPtFUMQZbo5ECVOwagrj78qakCgDutg5LHcKoW3lUtNHve', 'admin', FALSE);

SELECT id, login_id, name, email, role, is_default_password FROM users;