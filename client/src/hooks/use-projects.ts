import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

type ProjectsListParams = {
  limit?: number;
  offset?: number;
  sort?: "id" | "createdAt";
  order?: "asc" | "desc";
  category?: "technical" | "hobbies";
};

function toQueryString(params?: ProjectsListParams) {
  const sp = new URLSearchParams();
  if (!params) return "";
  if (params.limit !== undefined) sp.set("limit", String(params.limit));
  if (params.offset !== undefined) sp.set("offset", String(params.offset));
  if (params.sort) sp.set("sort", params.sort);
  if (params.order) sp.set("order", params.order);
  if (params.category) sp.set("category", params.category);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export function useProjects(params?: ProjectsListParams) {
  return useQuery({
    queryKey: [api.projects.list.path, params],
    queryFn: async () => {
      const res = await fetch(api.projects.list.path + toQueryString(params));
      if (!res.ok) throw new Error("Failed to fetch projects");
      return api.projects.list.responses[200].parse(await res.json());
    },
  });
}

export function useProject(id: number) {
  return useQuery({
    queryKey: [api.projects.get.path, id],
    queryFn: async () => {
      const res = await fetch(api.projects.get.path.replace(":id", id.toString()));
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch project");
      return api.projects.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}
