# MyDorm Management System

MyDorm is a web-based platform specifically designed to automate seat allocation and complaint management for a university girls' dormitory. The system replaces inefficient manual processes by streamlining seat allocation and complaint resolution for female students through a structured digital interface.

---

## 🚀 Key Technical Features

* **Structured Database:** The core of the system is a relational database normalized to the **Third Normal Form (3NF)** to ensure data consistency and reduce redundancy.
* **Data Integrity:** Built utilizing **manual SQL queries** to ensure absolute data integrity.
* **Error Prevention:** The system actively prevents duplicate applications from the same student and ensures no bed is ever double-allocated.
* **Role-Based Access Control (RBAC):** Access and permissions are strictly enforced based on whether the user is logged in as a student or an administrator.

---

## 👥 System Roles & Functionalities

### 👩‍🎓 Student Features
* **Secure Authentication:** Log in securely using a unique university registration number and password.
* **Seat Application:** Submit a single, streamlined application for a dormitory seat.
* **Allocation Tracking:** View real-time application status and, once approved, view specific details of the allocated building, room, and bed.
* **Complaint Management:** Submit complaints directly through the system and track their progress toward resolution.
* **Room Change Requests:** Easily submit requests to transfer to a different room.

### 👩‍💼 Administrator Features
* **Resource Management:** Create, update, and manage records for buildings, rooms, and individual beds.
* **Application Review:** Tools to seamlessly review, approve, or reject pending student seat applications.
* **Bed Allocation & Transfers:** Manually allocate specific beds to approved students and process official room transfers when necessary.
* **Complaint Resolution:** View all submitted student complaints and dynamically update their resolution status.
* **Information Access:** View comprehensive student profiles and maintain a complete, auditable history of historical seat allocations.

---

## 🛠️ Tech Stack

* **Frontend:** React, Tailwind
* **Backend:**  Node.js / Express
* **Database:** MySQL 

---
