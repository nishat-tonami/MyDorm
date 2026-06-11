USE mydorm;

-- Password: admin123
INSERT INTO users (name, email, password_hash, role) VALUES
('Dorm Admin','admin@mydorm.com','$2a$10$MTvYvzYBPtFUMQZbo5ECVOwagrj78qakCgDutg5LHcKoW3lUtNHve','admin');