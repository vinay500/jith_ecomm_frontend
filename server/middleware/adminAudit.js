const { AdminAuditLog } = require('../models');
const logger = require('../utils/logger');

/**
 * Reusable middleware factory that automatically creates an admin audit log entry
 * for high-risk admin actions.
 *
 * @param {string} action    Machine-readable action name, e.g. 'DELETE_PRODUCT'
 * @param {Function} [targetIdResolver]  Extracts the target UUID from req. Defaults to req.params.id
 * @param {Function} [beforeStateResolver]  Async fn that returns the state before change. Defaults to empty.
 *
 * Usage:
 *   router.delete('/:id', protect, authorize('admin'), auditAction('DELETE_PRODUCT'), deleteProduct);
 */
const auditAction = (action, targetIdResolver = null, beforeStateResolver = null) => {
    return async (req, res, next) => {
        const originalJson = res.json.bind(res);

        // Intercept the response to log AFTER the action succeeds
        res.json = async (body) => {
            try {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    const targetId = targetIdResolver
                        ? targetIdResolver(req)
                        : req.params.id;

                    const beforeState = beforeStateResolver
                        ? await beforeStateResolver(req)
                        : null;

                    await AdminAuditLog.create({
                        admin_user_id: req.user.id,
                        action,
                        target_id: targetId,
                        changes: {
                            before: beforeState,
                            after: body?.data || null
                        }
                    });
                }
            } catch (auditErr) {
                // Audit failure must NEVER break the actual response
                logger.error(`[AdminAudit] Failed to log action "${action}": ${auditErr.message}`);
            }

            return originalJson(body);
        };

        next();
    };
};

module.exports = auditAction;
