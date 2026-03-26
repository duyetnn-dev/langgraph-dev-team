Now I want you to implement a Menu (Header Navigation) component that works inside Craft.js editor.
Important: Follow the BaseButton component structure and styling conventions for consistency.

Create a responsive Menu/Header component with:
Logo (upload image)
Navigation items (Home, About, Contact, etc.)
Sticky header option
Responsive:
Desktop: horizontal menu
Mobile: hamburger menu (Drawer from Ant Design)

The component must support dynamic editing in Craft.js. Define props and make them editable:
type MenuProps = {
logo: string;
menuItems: { label: string; link: string }[];
showCTA: boolean;
ctaText: string;
ctaLink: string;
backgroundColor: string;
textColor: string;
isSticky: boolean;
};

Craft.js Integration
Register component as a Craft.js node
Add Menu.craft = { ... }
Define:
displayName
props (defaultProps)
related settings panel
Example:
Menu.craft = {
displayName: "Menu",
props: defaultProps,
related: {
settings: MenuSettings,
},
}

UI/UX Requirements

- Using Ant Design for UI components and tailwind for styling
- Ensure the menu is visually appealing and user-friendly
- Implement smooth transitions for the mobile hamburger menu
- Ensure the sticky header option works correctly on scroll

Code Structure

Generate code with clean structure:
components/
ui/
menu/
Menu.tsx
MenuSettings.tsx

Important Constraints
Use functional components
Use TypeScript strictly
No inline any types
Make component reusable
Avoid hardcoded values
Must work inside Craft.js Editor
