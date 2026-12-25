# Route Posts - Social Media (React)

Route Academy homework: a social media app built with React on top of the
[Route Posts API](https://route-posts.routemisr.com).

## Features

- Sign-up page and login page (with form validation)
- Home page with all posts (paginated, "Load more")
- Post details page with all comments on the post
- Profile page (user data, profile photo upload, my posts)
- Create, update and delete posts (text + optional image)
- Create, update and delete comments
- Change user password
- Protected routes: signed-out users are redirected to `/login`
- Loading, empty and error states for every request

## Tech stack

- React 19 + Vite
- React Router (routing and protected routes)
- TanStack Query + Axios (data fetching, caching, mutations)
- React Hook Form + Zod (forms and validation)
- Tailwind CSS (styling)
- React Hot Toast (notifications)

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Other scripts:

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run lint     # lint the code
```

## Project structure

```
src/
  api/         axios client + API functions (auth, posts, comments)
  components/  reusable UI (PostCard, PostForm, Comments, Navbar, route guards...)
  context/     AuthContext (token + current user)
  pages/       Login, Register, Home, PostDetails, Profile, ChangePassword, NotFound
  utils/       validation schemas and date helpers
```

## API

Base URL: `https://route-posts.routemisr.com` (can be overridden with a
`VITE_API_URL` variable in a `.env` file). The token returned from sign-in is
stored in `localStorage` and sent as `Authorization: Bearer <token>`.

| Feature | Endpoint |
| --- | --- |
| Sign up | `POST /users/signup` |
| Login | `POST /users/signin` |
| Change password | `PATCH /users/change-password` |
| My profile | `GET /users/profile-data` |
| Upload profile photo | `PUT /users/upload-photo` |
| All posts | `GET /posts?page=&limit=` |
| My posts | `GET /users/:userId/posts` |
| Single post | `GET /posts/:postId` |
| Create / update / delete post | `POST /posts`, `PUT /posts/:postId`, `DELETE /posts/:postId` |
| Post comments | `GET /posts/:postId/comments` |
| Create / update / delete comment | `POST /posts/:postId/comments`, `PUT` and `DELETE /posts/:postId/comments/:commentId` |
