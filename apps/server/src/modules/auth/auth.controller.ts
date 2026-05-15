import { Request, Response } from "express";
import { asyncHandler } from "@/common/utils/asyncHandler.js";
import { ApiResponse } from "@/common/utils/ApiResponse.js";
import { AuthService } from "./auth.service.js";
import { env } from "node:process";

export class AuthController {

    static me = asyncHandler(
        async (req: Request, res: Response) => {
            return res.status(200).json(
            new ApiResponse(
                true,
                "Current user fetched",
                req.user
            )
            );
        }
    );

    static register = asyncHandler(
        async (req: Request, res: Response) => {
        const user =
            await AuthService.register(req.body);

        return res.status(201).json(
            new ApiResponse(
            true,
            "User registered successfully",
            user
            )
        );
        }
    );

    static login = asyncHandler(
        async (req: Request, res: Response) => {
        const {
            user,
            accessToken,
            refreshToken,
        } = await AuthService.login(req.body);

        res.cookie(
            "refreshToken",
            refreshToken,
            {
                httpOnly: true,

                secure: env.NODE_ENV === "production",

                sameSite: "lax",
            }
        );

        return res.status(200).json(
            new ApiResponse(
            true,
            "Login successful",
            {
                user,

                accessToken,
            }
            )
        );
        }
    );

    static logout = asyncHandler(
        async (req: Request, res: Response) => {
            await AuthService.logout(
            req.user!.userId
            );

            res.clearCookie("refreshToken");

            return res.status(200).json(
            new ApiResponse(
                true,
                "Logout successful"
            )
            );
        }
    );

    static refresh = asyncHandler(
        async (req: Request, res: Response) => {
            const refreshToken =
            req.cookies.refreshToken;

            const data =
            await AuthService.refreshAccessToken(
                refreshToken
            );

            return res.status(200).json(
            new ApiResponse(
                true,
                "Access token refreshed",
                data
            )
            );
        }
    );
}