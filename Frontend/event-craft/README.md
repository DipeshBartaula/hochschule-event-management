# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


# Please try to follow the same structure and make sure your naming conventions are similar like I mentioned below:
# This is very important that we follow the same hierarchy so that we can avoid conflicts as less as we can while merging the code:

# Naming Conventions
1) for creating folders we will use a structure like: components, features, pages and so on....
2) for creating files we will use a structure like: GroupChat.jsx, Navbar.jsx, SearchFilter.jsx and so on....
3) for creating service (dummy data) we will use camel case like: eventService.js, chatService.js, searchService.js and so on...

# I have created a folder named Features where we can code all our features in a proper folder structure
1) Like you are working on a search filter feature so you need to create a folder inside Feature.
2) Name that folder as Search and inside this folder you may have many other folders.
3) Like if you need to call an API so you can create an api folder which will gonna work as a hook for that feature.
4) Then you also need a folder for components so you create another folder named as components and you will gonna add all of your components for that feature in that folder.
5) After that you might need a folder for pages to combine all of your components to develop a complete page.


