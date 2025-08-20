import { createRouter, createWebHistory } from "vue-router";
import MenuPage from "../pages/MenuPage.vue";
import MenuResult from "../pages/MenuResult.vue";

const routes = [
  { path: "/", component: MenuPage },
  { path: "/result", component: MenuResult },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
