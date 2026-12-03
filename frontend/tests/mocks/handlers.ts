import { http, HttpResponse } from "msw";
import { apiError, apiUrl } from "@tests/utils/api";

export const defaultHandlers = [
  http.get(apiUrl("/api/users/me"), () =>
    HttpResponse.json(apiError("UNAUTHORIZED", "Brak autoryzacji"), { status: 401 }),
  ),
];
