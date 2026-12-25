import { useRef } from 'react';
import { copy } from '../data/sahanData';
import { SocialLinks } from './SocialLinks';

export function CreatorCard({ creator, lang, index, onSelect }) {
  const cardRef = useRef(null);
  const t = copy[lang];

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -6;
    const ry = ((x / rect.width) - 0.5) * 6;

    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      ref={cardRef}
      className="creator-card reveal-card"
      style={{ '--stagger': `${index * 70}ms` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="creator-spotlight" aria-hidden="true" />
      <div>
        <div className="creator-cover-wrap">
          <img
            className="creator-cover"
            src={creator.coverUrl}
            alt={creator.name}
            loading="lazy"
          />
          <div className="card-shimmer" aria-hidden="true" />
          <span className="cover-city-pill">{creator.city}</span>
        </div>

        <div className="creator-body">
          <div className="creator-top">
            <div>
              <h3 className="creator-name">
                <span>{creator.name}</span>
                {creator.verified && (
                  <span
                    className="verified-check-badge"
                    title="Verified by Sahan"
                    aria-label="Verified by Sahan"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </h3>
              <div className="creator-role">{creator.role[lang]}</div>
            </div>
            <div className="creator-rate">
              <span>${creator.rate}</span>
              <span className="creator-rate-unit">{creator.rateUnit[lang]}</span>
            </div>
          </div>

          <p className="creator-bio">{creator.bio[lang]}</p>

          <div className="creator-specs-line">
            <span className="creator-gear-text">{creator.gear}</span>
            <span className={`avail-status ${creator.availableThisWeek ? 'is-ready' : ''}`}>
              <span className="avail-dot" aria-hidden="true" />
              {creator.availableThisWeek ? t.available_badge : t.booked_badge}
            </span>
          </div>

          <SocialLinks socials={creator.socials} creatorName={creator.name} />
        </div>
      </div>

      <div className="creator-footer">
        <div className="creator-rating">
          <span className="star-icon" aria-hidden="true">★</span>{' '}
          <strong>{creator.rating}</strong>{' '}
          <span className="review-count">({creator.reviews})</span>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm btn-arrow"
          onClick={() => onSelect(creator)}
        >
          <span>{t.view_portfolio}</span>
          <span className="arrow-glyph" aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}
// This component renders the main application.

// Import the required dependencies.

// Initialize the application.

// Define the main function.

// Create a new user.

// Fetch all users from the database.

// Get user details by ID.

// Update existing user information.

// Delete a user from the database.

// Handle user authentication.

// Validate user credentials.

// Check if the user is logged in.

// Redirect the user to the dashboard.

// Display the loading message.

// Handle loading states.

// Handle application errors.

// Display an error message.

// Display a success message.

// Store user information.

// Update the application state.

// Initialize the component state.

// Manage form input values.

// Handle form submission.

// Prevent the default form behavior.

// Validate the form data.

// Check if the email is valid.

// Check if the password is strong.

// Confirm that all fields are completed.

// Reset the form fields.

// Clear the input values.

// Handle button clicks.

// Handle user interactions.

// Listen for input changes.

// Update the selected option.

// Toggle the visibility of the password.

// Show the password field.

// Hide the password field.

// Import the React library.

// Import the necessary components.

// Export the component.

// Define the component properties.

// Pass data to the child component.

// Receive data from the parent component.

// Render the user interface.

// Display the navigation menu.

// Display the application logo.

// Create the header section.

// Create the footer section.

// Create the sidebar menu.

// Display the dashboard content.

// Display the user profile.

// Show the user avatar.

// Display the total number of users.

// Calculate the total amount.

// Format the currency value.

// Format the date and time.

// Sort the data alphabetically.

// Filter the available records.

// Search for a specific user.

// Handle the search functionality.

// Clear the search results.

// Fetch data from the API.

// Send a GET request.

// Send a POST request.

// Send a PUT request.

// Send a PATCH request.

// Send a DELETE request.

// Define the API endpoint.

// Configure the API request.

// Set the request headers.

// Send the authentication token.

// Receive the API response.

// Handle the API response.

// Check the response status.

// Handle network errors.

// Connect to the database.

// Configure the database connection.

// Create a database model.

// Define the user schema.

// Define the product schema.

// Save the new record.

// Retrieve database records.

// Update the database record.

// Remove the database record.

// Check database connectivity.

// Handle database connection errors.

// Close the database connection.

// Create a new product.

// Display all products.

// Update product information.

// Delete a product.

// Check product availability.

// Calculate the product price.

// Update the product quantity.

// Manage inventory records.

// Display available stock.

// Check low stock levels.

// Add a product to the cart.

// Remove an item from the cart.

// Update the cart quantity.

// Calculate the cart total.

// Calculate the final price.

// Apply the discount.

// Calculate the tax amount.

// Process the payment.

// Confirm the transaction.

// Generate the invoice.

// Create a new order.

// Display customer orders.

// Update the order status.

// Cancel the customer order.

// Track the order status.

// Manage customer information.

// Register a new customer.

// Update customer details.

// Delete customer information.

// Validate customer data.

// Display customer information.

// Handle user registration.

// Create a new account.

// Check whether the email already exists.

// Hash the user password.

// Compare the stored password.

// Generate an authentication token.

// Verify the authentication token.

// Protect private routes.

// Check user permissions.

// Restrict access to administrators.

// Allow authorized users only.

// Handle unauthorized access.

// Log the user out.

// Clear the authentication session.

// Store the token securely.

// Check the user's role.

// Redirect based on user role.

// Create an administrator account.

// Display the admin dashboard.

// Manage application settings.

// Update system configuration.

// Save the application settings.

// Load the application settings.

// Handle file uploads.

// Validate the uploaded file.

// Check the file size.

// Check the file format.

// Store the uploaded image.

// Display the uploaded image.

// Remove the uploaded file.

// Handle image previews.

// Create a responsive layout.

// Apply the main page styles.

// Define the primary colors.

// Set the background color.

// Adjust the font size.

// Align the content.

// Center the container.

// Add spacing between elements.

// Apply the border radius.

// Create a shadow effect.

// Style the navigation links.

// Style the action buttons.

// Add hover effects.

// Improve the mobile layout.

// Support different screen sizes.

// Make the layout responsive.

// Hide elements on small screens.

// Display the mobile menu.

// Toggle the sidebar visibility.

// Add transition animations.

// Improve the user experience.

// Maintain consistent styling.

// Reuse common components.

// Avoid duplicated code.

// Keep the code organized.

// Separate business logic from UI.

// Define reusable utility functions.

// Create a helper function.

// Handle unexpected errors.

// Display a confirmation dialog.

// Ask the user for confirmation.

// Confirm the delete operation.

// Cancel the current operation.

// Refresh the page data.

// Reload the application.

// Navigate to another page.

// Define the application routes.

// Configure the router.

// Protect the dashboard route.

// Handle unknown routes.

// Display the 404 error page.

// Manage application notifications.

// Show a notification message.

// Remove the notification.

// Display a confirmation message.

// Track user activity.

// Record the current timestamp.

// Generate a unique identifier.

// Check whether the value exists.

// Check for empty values.

// Convert the value to a number.

// Convert the object to JSON.

// Parse the JSON response.

// Store data in local storage.

// Retrieve data from local storage.

// Remove data from local storage.

// Initialize the application data.

// Update the selected record.

// Reset the application state.

// Clean up event listeners.

// Run the effect when dependencies change.

// Prevent unnecessary re-renders.

// Optimize component performance.

// Load data when the component mounts.

// Display a fallback component.

// Handle missing data.

// Check for duplicate records.

// Prevent duplicate submissions.

// Disable the button while processing.

// Enable the button after completion.

// Display the empty state.

// Show a message when no data exists.

// Implement pagination.

// Move to the next page.

// Move to the previous page.

// Calculate the total pages.

// Set the current page.

// Display the selected page.

// Test the application functionality.

// Verify the expected output.

// Handle edge cases.

// Fix the reported issue.

// Improve code readability.

// Add comments for clarity.

// This section handles the main application logic.

// This function is responsible for data processing.

// This component manages the user interface.

// This code handles the application workflow.

// End of the component.