import mongoose from 'mongoose';
import { Website, Subscription } from '../models/index.js';
import { getPlanConfig } from '../config/plans.js';
import { validatePublicUrl } from '../utils/urlSafety.js';
import { verifyLiveWebsite } from '../services/safeFetch.service.js';

const sendError = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message,
  });
};

// POST /api/websites
export const createWebsite = async (req, res, next) => {
  try {
    const { name, url } = req.body;

    if (typeof url !== 'string' || !url.trim()) {
      return sendError(res, 400, 'Website URL is required');
    }

    let safeUrl;

    try {
      safeUrl = await validatePublicUrl(url);
    } catch (error) {
      return sendError(res, 400, error.message);
    }

    const { url: normalizedUrl } = safeUrl;

    const subscription = await Subscription.findOne({
      userId: req.user.id,
    });

    if (!subscription || subscription.status !== 'active') {
      return sendError(
        res,
        403,
        'An active subscription is required to add websites'
      );
    }

    const plan = getPlanConfig(subscription.plan);

    const existingCount = await Website.countDocuments({
      userId: req.user.id,
    });

    if (existingCount >= plan.websiteLimit) {
      return sendError(
        res,
        403,
        `Your ${plan.name} plan allows ${plan.websiteLimit} website(s). Upgrade your plan to add more.`
      );
    }

    let liveWebsite;

    try {
      liveWebsite = await verifyLiveWebsite(normalizedUrl);
    } catch (error) {
      return sendError(res, 400, error.message);
    }

    const finalUrl = liveWebsite.url;
    const finalHostname = liveWebsite.hostname;

    const website = await Website.create({
      userId: req.user.id,
      name:
        typeof name === 'string' && name.trim()
          ? name.trim().slice(0, 100)
          : finalHostname,
      url: finalUrl,
      hostname: finalHostname,
      scheduleMinutes: plan.scheduleMinutes,
    });

    return res.status(201).json({
      success: true,
      message: 'Website added successfully',
      website,
    });
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 409, 'This website has already been added');
    }

    next(error);
  }
};

// GET /api/websites
export const getWebsites = async (req, res, next) => {
  try {
    const websites = await Website.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: websites.length,
      websites,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/websites/:id
export const getWebsiteById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, 'Invalid website ID');
    }

    const website = await Website.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!website) {
      return sendError(res, 404, 'Website not found');
    }

    return res.status(200).json({
      success: true,
      website,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/websites/:id
export const updateWebsite = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, 'Invalid website ID');
    }

    const { name, isActive } = req.body;

    if (name === undefined && isActive === undefined) {
      return sendError(res, 400, 'No website settings provided');
    }

    if (name !== undefined && typeof name !== 'string') {
      return sendError(res, 400, 'Website name must be a string');
    }

    if (isActive !== undefined && typeof isActive !== 'boolean') {
      return sendError(res, 400, 'Monitoring status must be true or false');
    }

    const website = await Website.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!website) {
      return sendError(res, 404, 'Website not found');
    }

    if (name !== undefined) {
      const trimmedName = name.trim().slice(0, 100);
      website.name = trimmedName || website.hostname;
    }

    if (isActive !== undefined) {
      if (isActive && !website.isActive) {
        const subscription = await Subscription.findOne({
          userId: req.user.id,
        });

        if (!subscription || subscription.status !== 'active') {
          return sendError(
            res,
            403,
            'An active subscription is required to enable website monitoring'
          );
        }

        const plan = getPlanConfig(subscription.plan);
        const activeCount = await Website.countDocuments({
          userId: req.user.id,
          isActive: true,
          _id: { $ne: website._id },
        });

        if (activeCount >= plan.websiteLimit) {
          return sendError(
            res,
            403,
            `Your ${plan.name} plan allows ${plan.websiteLimit} active website(s). Pause another website or upgrade your plan first.`
          );
        }

        website.scheduleMinutes = plan.scheduleMinutes;
      }

      website.isActive = isActive;
      if (isActive && !website.nextRunAt) {
        website.nextRunAt = new Date();
      }
    }

    await website.save();

    return res.status(200).json({
      success: true,
      message: 'Website settings updated',
      website,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/websites/:id
export const deleteWebsite = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, 'Invalid website ID');
    }

    const website = await Website.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });

    if (!website) {
      return sendError(res, 404, 'Website not found');
    }

    return res.status(200).json({
      success: true,
      message: 'Website deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};