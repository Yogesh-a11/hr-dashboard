import mongoose from 'mongoose';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';
import Event from '../models/Event.js';

export const getDashboardCounts = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const result = await Attendance.aggregate([
      {
        $facet: {
          totalEmployees: [
            {
              $lookup: {
                from: 'employees',
                pipeline: [
                  { $match: { status: 'active' } },
                  { $count: 'count' }
                ],
                as: 'empCount'
              }
            },
            { $unwind: '$empCount', },
            {
              $project: {
                _id: 0,
                totalEmployees: '$empCount.count'
              }
            }
          ],

          presentToday: [
            { $match: { date: { $gte: today, $lt: tomorrow }, status: 'present' } },
            { $count: 'count' },
            {
              $project: {
                _id: 0,
                presentToday: '$count'
              }
            }
          ],

          absentToday: [
            { $match: { date: { $gte: today, $lt: tomorrow }, status: 'absent' } },
            { $count: 'count' },
            {
              $project: {
                _id: 0,
                absentToday: '$count'
              }
            }
          ],

          weeklyInterviews: [
            {
              $lookup: {
                from: 'interviews',
                pipeline: [
                  {
                    $match: {
                      status: 'scheduled',
                      scheduledDate: { $gte: weekStart, $lt: weekEnd }
                    }
                  },
                  { $count: 'count' }
                ],
                as: 'intCount'
              }
            },
            { $unwind: '$intCount' },
            {
              $project: {
                _id: 0,
                weeklyInterviews: '$intCount.count'
              }
            }
          ],

          newApplications: [
            {
              $lookup: {
                from: 'applications',
                pipeline: [
                  {
                    $match: {
                      status: 'new',
                      appliedDate: { $gte: weekStart, $lt: weekEnd }
                    }
                  },
                  { $count: 'count' }
                ],
                as: 'appCount'
              }
            },
            { $unwind: '$appCount' },
            {
              $project: {
                _id: 0,
                newApplications: '$appCount.count'
              }
            }
          ],
          pendingLeaveRequests: [
            {
              $lookup: {
                from: 'leaverequests',
                pipeline: [
                  {
                    $match: {
                      status: 'Pending'
                    }
                  },
                  { $count: 'count' }
                ],
                as: 'leaveCount'
              }
            },
            { $unwind: '$leaveCount' },
            {
              $project: {
                _id: 0,
                pendingLeaveRequests: '$leaveCount.count'
              }
            }
          ]
        }
      },
      {
        $project: {
          totalEmployees: { $arrayElemAt: ['$totalEmployees.totalEmployees', 0] },
          presentToday: { $arrayElemAt: ['$presentToday.presentToday', 0] },
          absentToday: { $arrayElemAt: ['$absentToday.absentToday', 0] },
          weeklyInterviews: { $arrayElemAt: ['$weeklyInterviews.weeklyInterviews', 0] },
          newApplications: { $arrayElemAt: ['$newApplications.newApplications', 0] },
          pendingLeaveRequests: { $arrayElemAt: ['$pendingLeaveRequests.pendingLeaveRequests', 0] }
        }
      },
      {
        $addFields: {
          totalEmployees: { $ifNull: ['$totalEmployees', 0] },
          presentToday: { $ifNull: ['$presentToday', 0] },
          absentToday: { $ifNull: ['$absentToday', 0] },
          weeklyInterviews: { $ifNull: ['$weeklyInterviews', 0] },
          newApplications: { $ifNull: ['$newApplications', 0] },
          pendingLeaveRequests: { $ifNull: ['$pendingLeaveRequests', 0] }
        }
      }
    ]);

    // console.log(result);

    res.status(200).json({
      success: true,
      data: result[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getPendingLeaveRequests = async (req, res) => {
  try {
    const leaveRequests = await LeaveRequest
      .find({ status: 'Pending' })
      .select(
        '_id employeeId employeeName leaveType startDate endDate reason status createdAt'
      )
      .sort({ createdAt: -1 })
      .lean(); 

    res.status(200).json({
      success: true,
      count: leaveRequests.length,
      data: leaveRequests
    });
  } catch (error) {
    console.error('Error fetching pending leave requests:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


export const rejectOrAcceptLeaveRequest = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (status !== "Approved" && status !== "Rejected") {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave request ID"
      });
    }

    const leaveRequest = await LeaveRequest.findById(id);

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found"
      });
    }

    if (leaveRequest.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Leave request already ${leaveRequest.status}`
      });
    }

    leaveRequest.status = status;
    await leaveRequest.save();

    return res.status(200).json({
      success: true,
      message: `Leave request ${status} successfully`
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};






