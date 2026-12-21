# Set 4: Employee Payroll with Aggregation

A Node.js and MongoDB practical that manages employee payroll records and demonstrates MongoDB aggregation.

## Requirements

- Node.js installed
- A MongoDB Atlas cluster (or a local MongoDB server)
- A database user and an allowed IP address configured in MongoDB Atlas

## Setup in VS Code

1. Open this repository in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to a new file named `.env`.
4. In `.env`, replace the sample `MONGODB_URI` with your MongoDB Atlas connection string. Keep the username and password private.

   Example format:

   ```text
   MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/Company?retryWrites=true&w=majority
   DATABASE_NAME=Company
   RAISE_DEPARTMENT=IT
   ```

5. Run the program:

   ```bash
   npm start
   ```

6. Enter the employee details when prompted. Press Enter to use the default example values.

## Tasks covered

1. Add an employee to the `Employee` collection.
2. Use `aggregate()` and `$group` to display department-wise employee count, average salary and maximum salary.
3. Use `$sort` and `$limit` to display the three highest-paid employees.
4. Use `updateMany()` and `$mul` to give all employees in a selected department a 10% raise.

The six sample employees are inserted only when their employee IDs do not already exist, so rerunning the program does not duplicate those sample records. Each run adds the employee entered at the prompt and applies the selected department's raise.

## Important

- Do not commit your real `.env` file or share your MongoDB connection string.
- The salary raise is applied each time the program runs. Run it again only when you intend to apply another 10% raise.
