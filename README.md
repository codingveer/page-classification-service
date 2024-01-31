# product-discovery

This repo is used to manipulate the request and response to keep things working smoothly between the front-end and the constructor APIs

Node version being used - 20.11

## Steps to follow
- Clone repo
- Use node version 20.11
- Run npm install
- For development, create .env.development file and copy the contents of .env.example
- Hit /docs to get the swagger documentation for the repository while it is running.
# Modules
## `autoSuggest` Module

### Description
The `autoSuggest` module is designed to enhance user experience by providing real-time suggestions as users type in the search field. It interacts with the Constructor APIs to fetch relevant suggestions based on the current user input. This module is crucial for improving search efficiency and accuracy, making the user interface more intuitive and responsive.

### Example Query
An example query using the `autoSuggest` module might look like this:

http://localhost:8005/autoSuggest?q=br&format=true&size=9

In this example, `br` is the input from the user, and the module fetches suggestions based on this input. The returned object has `suggestion` array  which contains the relevant data to be displayed to the user.

### Usage
The `autoSuggest` module is integrated in the following parts of our application:

- **Search Bar**: It is primarily used in the search bar to provide instant suggestions as the user types, improving the search functionality and user experience.