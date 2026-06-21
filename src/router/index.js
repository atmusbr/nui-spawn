import { createRouter, createWebHashHistory } from "vue-router";

import Select from "@views/Select.vue";
import Create from "@views/Create.vue";
import Location from "@views/Location.vue";

const routes = [
  { path: "/", name: "Select", component: Select },
  { path: "/Create", name: "Create", component: Create },
  { path: "/Location", name: "Location", component: Location },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
