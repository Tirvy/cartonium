export const useDefaultPage = () => {
  const router = useRouter();
  const config = useRuntimeConfig();
  const clubname = String(config.public.defaultClub || 'terra');

  const route = router.getRoutes().find(item => item.name === 'gatherings-root');
  return (route?.path || '/clubs/:clubname/gatherings').replace(':clubname', clubname);
}
