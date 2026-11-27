 🔧 FixIt — Because Broken Things Deserve Better Days.

**Your home repair sidekick.** 🏠

Ever had a leaking tap, a stubborn ceiling fan or a drawer that refuses to cooperate?

Meet **FixIt** — a Home Repair Service Management System designed to make finding, requesting and managing home repairs a whole lot easier.

Built with C++, Object-Oriented Programming and a user-friendly frontend, FixIt brings customers, technicians and administrators together in one place.

> Less chaos. Fewer repair headaches. More things fixed. ✨

---

 🏡 What's FixIt All About?

FixIt is a home repair management application where customers can explore repair services, diagnose common household problems, find technicians and submit repair requests.

On the other side, administrators can manage technicians, monitor customer requests, assign repair jobs, update service statuses and generate bills.

Think of it as a little digital workspace that keeps the entire repair process organised.

 ✨ Features — What's Under the Hood?

 👤 Customer Corner

Everything a customer needs, without the unnecessary complications.

- **Customer Registration & Login** — Create an account and access your personal dashboard.
- **Browse Repair Services** — Explore plumbing, electrical and furniture repair categories.
- **Problem Diagnosis** — Identify common household problems and understand possible solutions.
- **Find Technicians** — Search for technicians based on their specialisation.
- **Submit Repair Requests** — Share your problem, contact details and address.
- **Track Repair Requests** — Keep an eye on the progress of your repair.
- **View Bills** — Access repair cost estimates and billing information.

🛠️ Admin Control Room

The place where all the repair magic gets managed.

- **Admin Authentication** — Dedicated access to administrative features.
- **Dashboard Overview** — Get an overview of repair activity.
- **Technician Management** — Add, view and search technicians.
- **Request Management** — View and manage customer repair requests.
- **Technician Assignment** — Assign technicians to repair jobs.
- **Status Updates** — Update requests as they move through the service process.
- **Bill Generation** — Generate bills based on labour and material charges.

💾 Behind the Scenes

- File handling for persistent application data.
- Separate customer and administrator workflows.
- Structured classes and modular code organisation.
- Automatic request ID generation.
- Cost estimation based on repair category and problem.

---

🧠 The OOP Behind FixIt

This isn't just about making things work. It's also about making the code organised, reusable and maintainable.

Here's how Object-Oriented Programming comes into play:

| OOP Concept | How FixIt Uses It |
|---|---|
| Encapsulation | Classes protect their data using private members and public methods. |
| Inheritance | Specialised repair classes inherit from the base `Repair` class. |
| Polymorphism | Virtual functions allow different repair types to implement their own behaviour. |
| Abstraction | The base `Repair` class provides a common interface for different repairs. |

 A Peek at the Class Structure

- `Repair` — Base class for repair services.
- `PlumbingRepair`, `ElectricalRepair`, `FurnitureRepair` — Specialised repair classes.
- `RepairManager` — Manages repair-related operations.
- `Technician` — Represents technician information.
- `TechnicianManager` — Handles technician management.
- `RepairRequest` — Stores individual customer repair requests.
- `RequestManager` — Manages request creation, tracking and updates.
- `Billing` — Handles labour charges, material charges and bill generation.
- `AuthManager` — Authentication functionality, if included in the final backend.

---

💻 Tech Stack

| Technology | Purpose |
|---|---|
| C++ | Core application logic |
| OOP | Modular application architecture |
| React.js | Frontend user interface |
| JavaScript | Frontend functionality |
| HTML & CSS | Structure and styling |
| Vite | Frontend development and build tooling |
| File Handling | Persistent application data |
| Git & GitHub | Version control |

---

 📂 Project Structure

```text
FixIt/
│
├── src/
│   ├── main.cpp
│   ├── Repair.h / Repair.cpp
│   ├── RepairTypes.h / RepairTypes.cpp
│   ├── RepairManager.h / RepairManager.cpp
│   ├── Technician.h / Technician.cpp
│   ├── TechnicianManager.h / TechnicianManager.cpp
│   ├── RepairRequest.h / RepairRequest.cpp
│   ├── RequestManager.h / RequestManager.cpp
│   └── Billing.h / Billing.cpp
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── data/
│
├── build.bat
├── start.bat
├── .gitignore
└── README.md
```

*The structure above highlights the main project files; supporting files may also be present.*

---

🚀 Getting Started

Want to explore FixIt locally? Here's how.

 Prerequisites

- Windows
- Git
- Microsoft Visual C++ compiler (MSVC) or another compatible C++ compiler
- Node.js and npm

1. Clone the Repository

```bash
git clone https://github.com/AmeyAmbekar/FixIt.git
```

2. Enter the Project Directory

```bash
cd FixIt
```

3. Build the C++ Backend

Use the included build script:

```powershell
.\build.bat
```

Alternatively, compile the C++ source files using your configured compiler.

4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

 5. Start the Frontend

```bash
npm run dev
```

Follow the local development URL printed by Vite.

**Note:** Start the backend using the project's configured startup script and ensure the frontend API configuration points to the correct backend address. Refer to the included scripts and `frontend/src/api.js` for the actual configuration.

---

🎯 Why I Built This

FixIt was developed as an Object-Oriented Programming project to explore how core programming concepts can be used to solve a practical, everyday problem.

The goal was to go beyond writing individual classes and build something that brings together multiple modules, user workflows, data persistence and application logic.

It was a great opportunity to work with C++, understand object-oriented design, and explore the connection between a frontend and backend.

---

🔮 What's Next?

There is always room for improvement!

Some ideas for future development:

- Online payment integration.
- Real-time repair request notifications.
- Technician availability scheduling.
- Customer feedback and ratings.
- Database integration.
- Deployment as a production-ready web application.
 👨‍💻 Developer

**Amey Ambekar**

Built with curiosity, C++, and a determination to fix more than just broken taps.

🔗 **GitHub Repository:**  
https://github.com/AmeyAmbekar/FixIt

⭐ If you find this project interesting, feel free to explore the code and share your thoughts!

FixIt — We bring the fix, you bring the problem.🔧
