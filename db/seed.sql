USE mydorm;

-- Password: admin123
INSERT INTO users (login_id, name, password_hash, role, is_default_password) VALUES
('admin@mydorm.com', 'Dorm Admin', '$2a$10$MTvYvzYBPtFUMQZbo5ECVOwagrj78qakCgDutg5LHcKoW3lUtNHve', 'admin', FALSE);

SELECT id, login_id, name, role, is_default_password FROM users;

//login_id : ADMIN001