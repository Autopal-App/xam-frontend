"use server";

import { env } from "@/src/lib/config";
import { ActionResponse } from "@/src/types/response";
import axios from "axios";
import { cookies } from "next/headers";
import { decrypt } from "../../utils/session";

export const dashboardAction = async (): Promise<ActionResponse> => {
  try {
    //This is a protected route so it need the access token
    // so we get it from the cookie

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;

    if (!sessionCookie) {
      return { success: false, message: "Unauthorized: No session found" };
    }

    //We stored sesstion as encrypted string and refreshtoken and accessToken are in that string so we decrypt it
    const session = await decrypt(sessionCookie);

    if (!session?.accessToken) {
      return { success: false, message: "Unauthorized: No access token" };
    }
    const resp = await axios.get(`${env.BACKEND_API_URL}/accounts/dashboard`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
    console.log("resp", resp);
    return {
      success: true,
      message: "Dashboard data fetched successfully",
      data: resp.data,
    };
  } catch (err) {
    console.error("Dashboard Fetch Error:", err.response?.data || err.message);
    return { success: false, message: "Failed to fetch dashboard data" };
  }
};
