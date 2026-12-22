import { createRouter, createWebHistory } from 'vue-router';

import MarketingHero from '@/headers/Marketing.vue';
import MarketingContent from '@/views/Marketing.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    // Marketing page route
    {
      path: '/',
      name: 'marketing',
      components: {
        header: MarketingHero,
        default: MarketingContent,
      },
      meta: {},
    },
    // Terms of Service page route
    {
      path: '/tos',
      name: 'tos',
      components: {
        header: () => import('@/headers/Terms.vue'),
        default: () => import('@/views/TOS.vue'),
      },
      meta: {
        documentName: 'Terms of Service',
        updated: 'November 23nd, 2026',
      },
    },
    // Privacy Policy page route
    {
      path: '/privacy',
      name: 'privacy',
      components: {
        header: () => import('@/headers/Terms.vue'),
        default: () => import('@/views/Privacy.vue'),
      },
      meta: {
        documentName: 'Privacy Policy',
        updated: 'November 23nd, 2026',
      },
    },
    // About page route
    {
      path: '/about',
      name: 'about',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/About.vue'),
      },
      meta: {
        header: {
          title: 'About Cumulonimbus',
          subtitle: "It's about the stuff and things.",
        },
      },
    },
    // Auth page route
    {
      path: '/auth',
      name: 'auth',
      components: {
        header: () => import('@/views/Auth.vue'),
      },
      meta: {
        noClouds: false,
      },
    },
    // Account Switcher page route
    {
      path: '/auth/switcher',
      name: 'account-switcher',
      components: {
        header: () => import('@/views/AccountSwitcher.vue'),
      },
      meta: {},
    },
    // Reset Password page route
    {
      path: '/auth/reset-password',
      name: 'reset-password',
      components: {
        header: () => import('@/views/ResetPassword.vue'),
      },
      meta: {},
    },
    // Account Lockdown page route
    {
      path: '/auth/lockdown',
      name: 'account-lockdown',
      components: {
        header: () => import('@/views/AccountLockdown.vue'),
      },
      meta: {},
    },
    // Account Rollback page route
    {
      path: '/auth/rollback',
      name: 'account-rollback',
      components: {
        header: () => import('@/views/AccountRollback.vue'),
      },
      meta: {},
    },
    // Email Verification page route
    {
      path: '/verify',
      name: 'verify',
      components: {
        header: () => import('@/views/user-space/Verify.vue'),
      },
      meta: {
        requiresAuth: true,
      },
    },
    // User space routes
    {
      path: '/dashboard',
      name: 'user-space-dashboard',
      components: {
        header: () => import('@/headers/UserDashboard.vue'),
        default: () => import('@/views/user-space/Dashboard.vue'),
      },
      meta: {
        requiresAuth: true,
        noClouds: false,
      },
    },
    {
      path: '/dashboard/files',
      name: 'user-space-files',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/user-space/Files.vue'),
      },
      meta: {
        requiresAuth: true,
        header: {
          title: 'Your Files',
          subtitle: 'Yeah, you uploaded all this.',
          backButton: '/dashboard',
        },
      },
    },
    {
      path: '/dashboard/file',
      name: 'user-space-file',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/user-space/File.vue'),
      },
      meta: {
        requiresAuth: true,
        header: {
          title: 'File Details',
          subtitle: 'Yeah, this one looks like a keeper.',
          backButton: '/dashboard/files',
        },
      },
    },
    {
      path: '/dashboard/upload',
      name: 'user-space-upload',
      components: {
        header: () => import('@/views/user-space/Upload.vue'),
      },
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/dashboard/account',
      name: 'user-space-account',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/user-space/Account.vue'),
      },
      meta: {
        requiresAuth: true,
        header: {
          title: 'Your Account',
          subtitle: "This one's all about you.",
          backButton: '/dashboard',
        },
      },
    },
    {
      path: '/dashboard/account/sessions',
      name: 'user-space-account-sessions',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/user-space/AccountSessions.vue'),
      },
      meta: {
        requiresAuth: true,
        header: {
          title: 'Your Active Sessions',
          subtitle: 'Where else are you logged in?',
          backButton: '/dashboard/account',
        },
      },
    },
    {
      path: '/dashboard/account/second-factors',
      name: 'user-space-account-second-factors',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/user-space/AccountSecondFactors.vue'),
      },
      meta: {
        requiresAuth: true,
        header: {
          title: 'Your Second Factors',
          subtitle: 'Multi-factor authentication rocks!',
          backButton: '/dashboard/account',
        },
      },
    },
    {
      path: '/dashboard/setup-guides',
      name: 'user-space-setup-guides',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/user-space/SetupGuides.vue'),
      },
      meta: {
        requiresAuth: true,
        header: {
          title: 'Setup Guides',
          subtitle: "We're here to guide you through the setup process.",
          backButton: '/dashboard',
        },
      },
    },
    {
      path: '/dashboard/setup-guide',
      name: 'user-space-setup-guide',
      components: {
        header: () => import('@/headers/UserSetupGuide.vue'),
        default: () => import('@/views/user-space/SetupGuide.vue'),
      },
      meta: {
        requiresAuth: true,
        noClouds: false,
      },
    },
    // Staff space routes
    {
      path: '/staff',
      name: 'staff-space-dashboard',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/Dashboard.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Staff Dashboard',
          subtitle: 'MFW (My Face When) when the staff is dashboard!',
        },
      },
    },
    {
      path: '/staff/users',
      name: 'staff-space-users',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/Users.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Users',
          subtitle: 'Manage all the users!',
          backButton: '/staff',
        },
      },
    },
    {
      path: '/staff/user',
      name: 'staff-space-user',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/User.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'User Details',
          subtitle: 'Manage user information and settings.',
          backButton: '/staff/users',
        },
      },
    },
    {
      path: '/staff/user/sessions',
      name: 'staff-space-user-sessions',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/UserSessions.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'User Sessions',
          subtitle: 'Manage user sessions.',
          backButton: '/staff/user',
        },
      },
    },
    {
      path: '/staff/user/second-factors',
      name: 'staff-space-user-second-factors',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/UserSecondFactors.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'User Second Factors',
          subtitle: 'Manage user second factors.',
          backButton: '/staff/user',
        },
      },
    },
    {
      path: '/staff/files',
      name: 'staff-space-files',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/Files.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Files',
          subtitle: 'Look at all of those files!',
          backButton: '/staff',
        },
      },
    },
    {
      path: '/staff/file',
      name: 'staff-space-file',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/File.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'File Details',
          subtitle: "Yup, that's a file.",
          backButton: '/staff/files',
        },
      },
    },
    {
      path: '/staff/domains',
      name: 'staff-space-domains',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/Domains.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Domains',
          subtitle: 'Look at the domains everyone can use!',
          backButton: '/staff',
        },
      },
    },
    {
      path: '/staff/setup-guides',
      name: 'staff-space-setup-guides',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/SetupGuides.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Setup Guides',
          subtitle: 'Help your users set up things correctly.',
          backButton: '/staff',
        },
      },
    },
    {
      path: '/staff/setup-guide',
      name: 'staff-space-setup-guide',
      components: {
        header: () => import('@/headers/StaffSetupGuide.vue'),
        default: () => import('@/views/staff-space/SetupGuide.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        noClouds: false,
      },
    },
    {
      path: '/staff/kill-switches',
      name: 'staff-space-kill-switches',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/KillSwitches.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Kill Switches',
          subtitle: 'Me when I kill the switches! :trol:',
          backButton: '/staff',
        },
      },
    },
    {
      path: '/staff/utilities',
      name: 'staff-space-utilities',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/staff-space/Utilities.vue'),
      },
      meta: {
        requiresAuth: true,
        requiresStaff: true,
        header: {
          title: 'Utilities',
          subtitle: 'Some nice utilities for staff users.',
          backButton: '/staff',
        },
      },
    },
    // Testing routes
    {
      path: '/ui-sandbox',
      name: 'ui-sandbox',
      components: {
        header: () => import('@/headers/Testing.vue'),
        default: () => import('@/views/test/Testing.vue'),
      },
      meta: {},
    },
    {
      path: '/ui-sandbox/sink',
      name: 'testing-link-sink',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
      },
      meta: {
        header: {
          title: 'Testing Zone Link Sink',
          subtitle: 'WARNING: Contents may be epicsauce!',
        },
      },
    },
    // Debug route
    {
      path: '/debug',
      name: 'debug',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/Debug.vue'),
      },
      meta: {
        header: {
          title: 'Debug',
          subtitle:
            'Warning: Bug removal area, watch out for comically large hammers coming to squish you!',
        },
      },
    },
    // soft 404
    {
      path: '/:pathMatch(.*)*',
      name: '404',
      components: {
        header: () => import('@/headers/SuperQuickHeader.vue'),
        default: () => import('@/views/404.vue'),
      },
      meta: {
        header: {
          title: "404. We couldn't find that.",
          subtitle: 'Your requested page is in another castle.',
          backButton: '/',
        },
      },
    },
  ],
});

// let finishViewTransition: (() => void) | undefined;
//
// import {ref} from 'vue';
// export const visible = ref(false);
//
// router.beforeResolve((to, from) => {
//   if (!document.startViewTransition || to.fullPath === from.fullPath) return;
//
//   return new Promise<void>((resolve) => {
//     visible.value = false;
//     setTimeout(() => {
//
//     document.startViewTransition(
//       () =>
//         new Promise<void>((done) => {
//           function doThing() {
//             visible.value = true;
//             done();
//             setTimeout(() => {
//             }, 200);
//           }
//
//           finishViewTransition = doThing;
//           resolve();
//         }),
//     );
//     }, 100);
//   });
// });
//
// router.afterEach(() => {
//   const finish = finishViewTransition;
//   finishViewTransition = undefined;
//   if (finish) nextTick(finish);
// });
