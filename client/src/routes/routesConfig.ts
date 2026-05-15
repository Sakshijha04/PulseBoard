import type { ComponentProps, ComponentType } from "react";
import AuthPage from "../pages/authPage.tsx";
import Dashboard from "../pages/dashboard.tsx";
import PollPage from "../pages/pollPage.tsx";

export interface RouteConfig {
  path: string;
  component: ComponentType<any>;
  props?: Record<string, unknown>;
  children?: RouteConfig[];
}

const loginPageProps = {
  mode: "login",
} satisfies ComponentProps<typeof AuthPage>;

const registerPageProps = {
  mode: "register",
} satisfies ComponentProps<typeof AuthPage>;

export const routesConfig: RouteConfig[] = [
  {
    path: "/",
    component: AuthPage,
    props: loginPageProps,
  },
  {
    path: "/dashboard",
    component: Dashboard,
  },
  {
    path: "/poll",
    component: PollPage,
  },
  {
    path: "/public/:pollId",
    component: PollPage,
  },
  {
    path: "/protected/:pollId",
    component: PollPage,
  },
  {
    path: "/login",
    component: AuthPage,
    props: loginPageProps,
  },
  {
    path: "/register",
    component: AuthPage,
    props: registerPageProps,
  },
];
