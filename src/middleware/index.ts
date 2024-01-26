import myFirstMiddleware from "./allItemsFirst.middleware";
import mySecondMiddleware from "./allItemsSecond.middleware";

const sequence = {
    getAllItems: [myFirstMiddleware, mySecondMiddleware]
}

export default sequence;