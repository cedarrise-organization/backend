import jwt from "jsonwebtoken";
import { coordinatedRefresh } from "../services/auth.services.js";
import { Request, Response, NextFunction } from "express";
import { getUserPermissions } from "../utils/rbac.util.js";
import { verifyAccessToken } from "../utils/token.util.js";
import { ForbiddenError, UnauthorizedError } from "../lib/error.js";
import { accessCookieOptions, refreshCookieOptions } from "../lib/cookie.js";

export const authenticate = () => async (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies["cedaraccess"];

  if (!token) throw new UnauthorizedError("No token provided");

  try {
    const payload = verifyAccessToken(token);

    if (payload.type !== "access") throw new UnauthorizedError("Invalid token type");

    req.user = { id: payload.sub, name: payload.name, department: payload.department };

    next();
  } catch (error: any) {
    if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
      const refreshToken = req.cookies["cedarrefresh"];
      if (!refreshToken) throw new UnauthorizedError("No refresh token provided");

      const authResponse = await coordinatedRefresh(
        refreshToken,
        (req as any).correlationId,
        req.headers["user-agent"] as string,
      );

      res.cookie("cedaraccess", authResponse.meta.accessToken, {
        ...accessCookieOptions,
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      });
      res.cookie("cedarrefresh", authResponse.meta.refreshToken, {
        ...refreshCookieOptions,
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      });

      req.user = {
        id: authResponse.meta.sub,
        name: authResponse.meta.name,
        department: authResponse.meta.department,
      };

      return next();
    }

    throw new UnauthorizedError("Invalid access token");
  }
};

export const authorize =
  (...requiredPermissions: string[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }

      const userPermissions = await getUserPermissions(req.user.id);

      const missing = requiredPermissions.filter((p) => !userPermissions.includes(p));

      if (missing.length > 0) {
        throw new ForbiddenError("You do not have the required permission");
      }

      next();
    } catch (err) {
      next(err);
    }
  };
