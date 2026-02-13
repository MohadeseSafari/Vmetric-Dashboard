export const endpointUrls = {
  base: {
    dummyjson: "https://dummyjson.com",
    rawg: "https://api.rawg.io/api",
  },
  internal: {
    auth: {
      login: "/api/auth/login",
      refresh: "/api/auth/refresh",
      me: "/api/auth/me",
      logout: "/api/auth/logout",
    },
    rawg: {
      games: "/api/rawg/games",
      genres: "/api/rawg/genres",
      platforms: "/api/rawg/platforms",
      gameById: (gameId: string | number) => `/api/rawg/games/${gameId}`,
      gameScreenshotsById: (gameId: string | number) => `/api/rawg/games/${gameId}/screenshots`,
    },
    users: {
      byId: (userId: string | number) => `/api/users/${userId}`,
    },
  },
  provider: {
    auth: {
      login: "/auth/login",
      refresh: "/auth/refresh",
      me: "/auth/me",
    },
    rawg: {
      games: "/games",
      genres: "/genres",
      platformsParents: "/platforms/lists/parents",
      gameById: (gameId: string | number) => `/games/${gameId}`,
      gameScreenshotsById: (gameId: string | number) => `/games/${gameId}/screenshots`,
    },
    products: {
      root: "/products",
      categories: "/products/categories",
      search: "/products/search",
      byId: (productId: string | number) => `/products/${productId}`,
      categoryBySlug: (category: string) => `/products/category/${encodeURIComponent(category)}`,
    },
    users: {
      root: "/users",
      search: "/users/search",
      filter: "/users/filter",
      add: "/users/add",
      login: "/user/login",
      me: "/user/me",
      byId: (userId: string | number) => `/users/${userId}`,
      postsByUserId: (userId: string | number) => `/users/${userId}/posts`,
      todosByUserId: (userId: string | number) => `/users/${userId}/todos`,
      cartsByUserId: (userId: string | number) => `/users/${userId}/carts`,
    },
  },
} as const;
