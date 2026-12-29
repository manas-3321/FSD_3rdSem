# Experiment 07: Install MongoDB & Create Database

**AIM:** Install MongoDB (or use MongoDB Atlas). Create a new database `studentDB` with a collection `students`.

## Installation Steps

### Step 1: Download MongoDB
1. Open the official MongoDB Community Server website.
2. Version: Latest
3. Platform: Windows
4. Package: MSI
5. Click Download.

### Step 2: Install MongoDB
1. Open the downloaded `.msi` file.
2. Next → Accept License → Next.
3. In Setup Type, select **Complete**.
4. Keep **Install MongoDB as a Service** checked.
5. Click Install.

### Step 3: Install MongoDB Compass
- During installation, keep **Install MongoDB Compass** selected.
- Compass is MongoDB's GUI software.

### Step 4: Connect to MongoDB
1. Open MongoDB Compass.
2. Enter the connection string: `mongodb://localhost:27017`
3. Click **Connect**.

### Step 5: Create Database
1. Click **Create Database**.
2. Database Name: `studentDB`
3. Collection Name: `students`
4. Click **Create Database**.
