import "dotenv/config";
import mongoose from 'mongoose';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import LeaveRequest from '../models/LeaveRequest.js';
import { connectDB } from '../config/db.js';

async function seedDatabase() {
    try {
        
        connectDB();
    // Insert Employees (257 total)
    await Employee.deleteMany({});
    await Attendance.deleteMany({});
    await Interview.deleteMany({});
    await Application.deleteMany({});
    await LeaveRequest.deleteMany({});

    console.log('✅ Cleared existing data');

    // ==========================================
    // INSERT EMPLOYEES
    // ==========================================
    const employees = [];
    for (let i = 1; i <= 257; i++) {
      employees.push({
        _id: new mongoose.Types.ObjectId(),
        name: `Employee ${i}`,
        email: `employee${i}@company.com`,
        department: ['Engineering', 'Sales', 'HR', 'Marketing', 'Finance'][Math.floor(Math.random() * 5)],
        position: `Position ${i}`,
        joinDate: new Date(2022 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        status: Math.random() > 0.1 ? 'active' : 'inactive'
      });
    }
    const insertedEmployees = await Employee.insertMany(employees);
    console.log(`✅ Inserted ${insertedEmployees.length} employees`);

    // ==========================================
    // INSERT ATTENDANCE - FIX: No Duplicates
    // ==========================================
    const attendanceRecords = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Create a Set to track (employeeId, date) combinations
    const usedCombinations = new Set();

    for (let d = 6; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);

      // For each day, ensure each employee has max 1 attendance record
      for (const employee of insertedEmployees) {
        // Create unique key: "empId-dateString"
        const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD format
        const key = `${employee._id.toString()}-${dateString}`;

        // Skip if already added this combination
        if (usedCombinations.has(key)) {
          continue;
        }

        // Random status
        const randomStatus = Math.random();
        let status = 'present';
        if (randomStatus > 0.9) status = 'absent';
        else if (randomStatus > 0.8) status = 'late';
        else if (randomStatus > 0.7) status = 'half-day';

        attendanceRecords.push({
          employeeId: employee._id,
          date: new Date(date),
          status: status,
          checkInTime: new Date(date.getTime() + Math.random() * 3600000),
          checkOutTime: new Date(date.getTime() + 28800000 + Math.random() * 3600000)
        });

        // Mark this combination as used
        usedCombinations.add(key);
      }
    }

    await Attendance.insertMany(attendanceRecords);
    console.log(`✅ Inserted ${attendanceRecords.length} attendance records`);

    // ==========================================
    // INSERT INTERVIEWS
    // ==========================================
    const interviews = [];
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    for (let i = 0; i < 5; i++) {
      const randomDate = new Date(weekStart.getTime() + Math.random() * (weekEnd - weekStart));
      interviews.push({
        candidateName: `Candidate ${i + 1}`,
        email: `candidate${i + 1}@email.com`,
        position: `Position ${i + 1}`,
        scheduledDate: randomDate,
        interviewerName: `Interviewer ${Math.floor(Math.random() * 5) + 1}`,
        status: 'scheduled'
      });
    }
    await Interview.insertMany(interviews);
    console.log(`✅ Inserted ${interviews.length} interviews`);

    // ==========================================
    // INSERT APPLICATIONS
    // ==========================================
    const applications = [];
    for (let i = 0; i < 23; i++) {
      const randomDate = new Date(weekStart.getTime() + Math.random() * (weekEnd - weekStart));
      applications.push({
        candidateName: `Applicant ${i + 1}`,
        email: `applicant${i + 1}@email.com`,
        position: `Position ${(i % 5) + 1}`,
        appliedDate: randomDate,
        status: 'new',
        rating: Math.floor(Math.random() * 5) + 1
      });
    }
    await Application.insertMany(applications);
    console.log(`✅ Inserted ${applications.length} applications`);

    // ==========================================
    // INSERT LEAVE REQUESTS
    // ==========================================
    const leaveRequests = [];
    const leaveTypes = ['Annual', 'Sick', 'Personal', 'Maternity', 'Paternity'];
    
    for (let i = 0; i < 8; i++) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30) + 1);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 5) + 1);

      leaveRequests.push({
        employeeId: insertedEmployees[Math.floor(Math.random() * insertedEmployees.length)]._id,
        employeeName: `Employee ${Math.floor(Math.random() * 257) + 1}`,
        startDate: startDate,
        endDate: endDate,
        leaveType: leaveTypes[Math.floor(Math.random() * leaveTypes.length)],
        reason: `Leave request for ${Math.floor(Math.random() * 5) + 1} days`,
        status: 'Pending'
      });
    }
    await LeaveRequest.insertMany(leaveRequests);
    console.log(`✅ Inserted ${leaveRequests.length} leave requests`);

    console.log('\n✅ Database seeded successfully!');
    console.log(`📊 Summary:`);
    console.log(`   - Employees: ${insertedEmployees.length}`);
    console.log(`   - Attendance Records: ${attendanceRecords.length}`);
    console.log(`   - Interviews: ${interviews.length}`);
    console.log(`   - Applications: ${applications.length}`);
    console.log(`   - Leave Requests: ${leaveRequests.length}`);
    
    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Connection closed');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
}

seedDatabase();