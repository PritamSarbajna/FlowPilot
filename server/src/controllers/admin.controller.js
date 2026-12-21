
import mongoose from 'mongoose';
import User from '../models/User.js';

/**
 * Escape special regex characters in user search input.
 */
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/admin/users
 * List users with pagination and optional search.
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const search = String(req.query.search || '').trim();

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search query cannot exceed 100 characters.',
      });
    }

    const filter = {};

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('name email role isDisabled createdAt updatedAt')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id/status
 * Disable or re-enable a user account.
 */
export const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isDisabled } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    if (typeof isDisabled !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isDisabled must be a boolean.',
      });
    }

    if (id === req.user.id && isDisabled) {
      return res.status(400).json({
        success: false,
        message: 'You cannot disable your own account.',
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: { isDisabled } },
      {
        new: true,
        runValidators: true,
      }
    ).select('name email role isDisabled');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: isDisabled
        ? 'User account disabled successfully.'
        : 'User account enabled successfully.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
