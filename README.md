# CoachPro Landing Page

A modern, responsive landing page for CoachPro - an all-in-one management system for tennis coaches.

## Features

- **Dark Theme Design**: Beautiful dark theme with subtle grid pattern overlay
- **Light Theme Toggle**: Switch between dark and light modes with persistent preference
- **Responsive Layout**: Fully responsive design that works on all devices
- **Smooth Animations**: Scroll-triggered animations and smooth transitions
- **Interactive Form**: Contact form with validation and submission handling
- **Modern UI**: Clean, professional design matching the provided screenshots

## Sections

1. **Hero Section**: Main headline with call-to-action button
2. **Features Section**: Grid of feature cards showcasing platform capabilities
3. **How It Works**: Three-step process explanation
4. **Get in Touch**: Contact form with multiple questions

## Getting Started

### Prerequisites

No build tools or dependencies required! This is a pure HTML/CSS/JavaScript project.

### Installation

1. Clone or download this repository
2. Open `index.html` in your web browser
3. That's it! No build process needed.

### File Structure

```
CoachPro 2/
├── index.html      # Main HTML file
├── styles.css      # All styling and themes
├── script.js       # JavaScript for interactivity
└── README.md       # This file
```

## Usage

### Opening the Page

Simply open `index.html` in any modern web browser:
- Chrome
- Firefox
- Safari
- Edge

### Theme Toggle

Click the moon icon in the top-right corner to toggle between dark and light themes. Your preference is saved in localStorage.

### Navigation

Click on the navigation links (Features, How it Works, Get in Touch) to smoothly scroll to the respective sections.

### Form Submission

Fill out the contact form and click "Submit". Currently, the form data is logged to the console. In a production environment, you would connect this to your backend API.

## Customization

### Colors

Edit the CSS variables in `styles.css` to customize the color scheme:

```css
:root {
    --bg-primary: #0a0a0a;
    --bg-secondary: #1a1a1a;
    --accent: #14b8a6;
    /* ... more variables */
}
```

### Content

Edit `index.html` to update:
- Text content
- Feature descriptions
- Form questions
- Navigation links

### Styling

All styles are in `styles.css`. The design uses CSS Grid and Flexbox for layout, making it easy to modify.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements

- Backend integration for form submissions
- Additional animations
- More interactive elements
- Analytics integration
- SEO optimization

## License

This project is created for CoachPro. All rights reserved.

## Contact

For questions or support, please reach out through the contact form on the landing page.

