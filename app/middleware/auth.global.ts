export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession();

  if (loggedIn.value) {
    return;
  }

  // Mirrors the old @nuxtjs/supabase redirect rules:
  //   include: /clubs/*/information/edit, /clubs(/*)/settings(/*)?, /admin(/*)?
  //   exclude: /users/*
  if (to.path.startsWith('/users/')) {
    return;
  }

  const isProtected =
    /^\/clubs\/[^/]+\/information\/edit(\/|$)/.test(to.path) ||
    /^\/clubs(\/[^/]*)?\/settings(\/|$)/.test(to.path) ||
    /^\/admin(\/|$)/.test(to.path);

  if (!isProtected) {
    return;
  }

  const redirectCookie = useCookie<string | null>('redirect-path');
  redirectCookie.value = to.fullPath;

  return navigateTo('/');
});
