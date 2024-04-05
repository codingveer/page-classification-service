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
:
In this example, `br` is the input from the user, and the module fetches suggestions based on this input. The returned object has `suggestion` array  which contains the relevant data to be displayed to the user.

### Usage
The `autoSuggest` module is integrated in the following parts of our application:

- **Search Bar**: It is primarily used in the search bar to provide instant suggestions as the user types, improving the search functionality and user experience.

## `recommendation` Module
### Description
The recommendation API route provides a flexible and powerful way to retrieve various types of product recommendations tailored to different scenarios and user contexts. This route leverages advanced algorithms and data analysis to offer personalized and relevant recommendations, enhancing the overall user experience and facilitating product discovery.

The route supports multiple recommendation strategies, including:

1. **Alternative Recommendations**: Suggest alternative products that are similar or related to a specific item, allowing users to explore variations or alternative options.

2. **Complementary Recommendations**: Recommend complementary or accessory products that can be used in conjunction with a particular item, helping users find relevant add-ons or complementary purchases.

3. **Recently Viewed Recommendations**: Display recommendations based on the user's recently viewed products, enabling them to quickly revisit or explore items they have shown interest in.

4. **User Featured Recommendations**: Highlight recommendations tailored to individual users based on their preferences, purchase history, or browsing behavior, providing a personalized shopping experience.

5. **Bestseller Recommendations**: Showcase the most popular and top-selling products, giving users insight into trending or highly sought-after items.

The recommendation API route can be accessed via a GET request, and various parameters can be provided to specify the desired recommendation type, product identifiers, user information, and other filtering criteria. The response will contain a curated list of recommended products, along with relevant metadata.
### Example Query
An example query using the `recommendation` module might look like this:
http://0.0.0.0:8005/recommendations/plp_4?userId=8051890


# Obstacles Overcome: Navigating the road so far
## 1) FST_ERR_REP_ALREADY_SENT error for a route with async operation
#### `Explanation`:
We faced an issue where a route with async operations was throwing FST_ERR_REP_ALREADY_SENT
error. We had used done() at the end of all middleware functions like we normally do to pass 
on the flow of execution from that middleware to the next function.
#### `Solution`:
Adding done() to middleware function of a route with async operation can cause it to send
response again causing this issue. So avoid adding done() as the flow continues without 
having to manually do it using that function.
#### `Reference links`:
https://stackoverflow.com/questions/70506759/fst-err-rep-already-sent