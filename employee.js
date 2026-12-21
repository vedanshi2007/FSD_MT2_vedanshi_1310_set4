require("dotenv").config();
const { MongoClient } = require("mongodb");
const readline = require("readline");

const uri = process.env.MONGODB_URI;
const databaseName = process.env.DATABASE_NAME || "Company";
const raiseDepartment = process.env.RAISE_DEPARTMENT || "IT";

if (!uri) {
    console.error("MongoDB connection string is missing.");
    console.error("Create a .env file and set MONGODB_URI. See README.md.");
    process.exit(1);
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => rl.question(question, answer => resolve(answer.trim())));
}

async function main() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log("\nConnected to MongoDB Atlas successfully.");

        const db = client.db(databaseName);
        const employees = db.collection("Employee");

        // Create or update sample employees without inserting duplicates on every run.
        const sampleEmployees = [
            { employeeId: 101, name: "Rahul", department: "IT", salary: 50000, joiningYear: 2022 },
            { employeeId: 102, name: "Aman", department: "HR", salary: 40000, joiningYear: 2021 },
            { employeeId: 103, name: "Priya", department: "IT", salary: 70000, joiningYear: 2023 },
            { employeeId: 104, name: "Neha", department: "Finance", salary: 60000, joiningYear: 2020 },
            { employeeId: 105, name: "Rohit", department: "HR", salary: 45000, joiningYear: 2022 },
            { employeeId: 106, name: "Sneha", department: "IT", salary: 80000, joiningYear: 2021 }
        ];

        for (const employee of sampleEmployees) {
            await employees.updateOne(
                { employeeId: employee.employeeId },
                { $setOnInsert: employee },
                { upsert: true }
            );
        }
        console.log("Sample employee records are ready.");

        // Task 1: Add an employee.
        const name = await ask("\nEnter employee name to add: ") || "Karan";
        const department = await ask("Enter department: ") || "Finance";
        const salaryInput = await ask("Enter salary: ") || "55000";
        const joiningYearInput = await ask("Enter joining year: ") || String(new Date().getFullYear());

        const salary = Number(salaryInput);
        const joiningYear = Number(joiningYearInput);

        if (!Number.isFinite(salary) || salary <= 0 ||
            !Number.isInteger(joiningYear) || joiningYear < 1900) {
            throw new Error("Please enter a valid positive salary and joining year.");
        }

        const lastEmployee = await employees.find().sort({ employeeId: -1 }).limit(1).toArray();
        const nextId = lastEmployee.length ? lastEmployee[0].employeeId + 1 : 107;

        await employees.insertOne({
            employeeId: nextId,
            name,
            department,
            salary,
            joiningYear
        });
        console.log("\nEmployee added successfully.");

        // Task 2: Department-wise employee count, average salary and maximum salary.
        console.log("\nDepartment-wise employee report:");
        const departmentReport = await employees.aggregate([
            {
                $group: {
                    _id: "$department",
                    totalEmployees: { $sum: 1 },
                    averageSalary: { $avg: "$salary" },
                    maximumSalary: { $max: "$salary" }
                }
            },
            { $sort: { _id: 1 } }
        ]).toArray();

        console.table(departmentReport.map(item => ({
            department: item._id,
            totalEmployees: item.totalEmployees,
            averageSalary: Math.round(item.averageSalary * 100) / 100,
            maximumSalary: item.maximumSalary
        })));

        // Task 3: Display the top 3 highest-paid employees.
        console.log("\nTop 3 highest-paid employees:");
        const topEmployees = await employees.find(
            {},
            { projection: { _id: 0, employeeId: 1, name: 1, department: 1, salary: 1, joiningYear: 1 } }
        ).sort({ salary: -1, employeeId: 1 }).limit(3).toArray();

        console.table(topEmployees);

        // Task 4: Give a 10 percent raise to every employee in the selected department.
        const selectedDepartment = await ask(
            "\nDepartment for 10% raise [" + raiseDepartment + "]: "
        ) || raiseDepartment;

        const raiseResult = await employees.updateMany(
            { department: selectedDepartment },
            { $mul: { salary: 1.10 } }
        );

        console.log(
            "\n10% raise applied to " + raiseResult.modifiedCount +
            " employee(s) in the " + selectedDepartment + " department."
        );

        // Show final employee records.
        console.log("\nFinal employee records:");
        const finalEmployees = await employees.find(
            {},
            { projection: { _id: 0 } }
        ).sort({ employeeId: 1 }).toArray();

        console.table(finalEmployees);

    } catch (error) {
        console.error("\nError:", error.message);
        process.exitCode = 1;
    } finally {
        rl.close();
        await client.close();
    }
}

main();
