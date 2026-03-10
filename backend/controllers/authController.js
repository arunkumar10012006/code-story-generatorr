import {
  createOrUpdateUser,
  recordLogin,
  getLoginHistory,
  getAnalysisHistory,
} from "../db/database.js";

export function loginUser(req, res) {
  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const user = createOrUpdateUser(name, email);
  const login = recordLogin(user.id);

  return res.json({
    status: "success",
    user,
    loginId: login.id,
  });
}

export function getUserHistory(req, res) {
  const userId = Number(req.params.userId);
  if (!userId) {
    return res.status(400).json({ error: "Valid userId is required" });
  }

  const loginHistory = getLoginHistory(userId, 30);
  const analysisHistory = getAnalysisHistory(userId, 30);

  return res.json({
    status: "success",
    loginHistory,
    analysisHistory,
  });
}
