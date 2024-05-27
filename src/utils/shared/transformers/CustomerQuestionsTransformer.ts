import { URL } from 'url';
import {
    each, get, size, filter, sortBy,
} from 'lodash';
import { turnto } from '../configs/services/index';

export default class CustomerQuestionsTransformer {
    /**
   * Transform questions JSON structure
   *
   * @param {Object} data
   * @param {String} pageType
   *
   * @returns {Object}
   */
    transformData(questions) {
        const transformed = [];

        each(questions, (question) => {
            let link = get(question, 'catalogItems.0.url', '');
            link = new URL(link).pathname;

            const title = get(question, 'catalogItems.0.title', '');
            const user = this.transformUser(question);

            let dateCreated = get(question, 'dateCreated', '');
            dateCreated = this.transformDate(dateCreated);

            let answers = get(question, 'answers', []);
            answers = this.transformAnswersData(answers);

            if (turnto.ANSWERS_LIMIT) {
                answers = answers.splice(0, turnto.ANSWERS_LIMIT);
            }

            transformed.push({
                title,
                link,
                dateCreated,
                user,
                text: get(question, 'text', ''),
                flagForExpert: get(question, 'flagForExpert', false),
                upVotes: get(question, 'upVotes', 0),
                isStaff: get(question, 'isStaff', false),
                answers,
                tags: get(question, 'tags', []),
                catalogItems: get(question, 'catalogItems', []),
            });
        });

        return transformed;
    }

    /**
   * Transform answers JSON structure
   *
   * @param {Object} data
   * @param {String} pageType
   *
   * @returns {Object}
   */
    transformAnswersData(answers) {
        const transformed = [];

        each(answers, (answer) => {
            const user = this.transformUser(answer);

            let dateCreated = get(answer, 'dateCreated', '');
            dateCreated = this.transformDate(dateCreated);

            transformed.push({
                dateCreated,
                user,
                text: get(answer, 'text', ''),
                thanked: get(answer, 'thanked', false),
                upVotes: get(answer, 'upVotes', 0),
                isStaff: get(answer, 'isStaff', false),
                bestAnswer: get(answer, 'bestAnswer', false),
                replyCount: get(answer, 'replyCount', []),
                replies: get(answer, 'replies', []),
                tags: get(answer, 'tags', []),
            });
        });

        return transformed;
    }

    /**
   * Transform dates to "M j, Y" format (e.g.: Dec 2, 2019)
   *
   * @param {String} strDate
   *
   * @returns {String}
   */
    transformDate(strDate) {
        if (strDate === null) {
            return '';
        }

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const substr = strDate.substr(0, 10).split('-');
        const y = substr[0];
        const m = months[parseInt(substr[1], 10) - 1];
        const d = substr[2];

        return `${m} ${d}, ${y}`;
    }


    /**
   * Transform answers JSON structure
   *
   * @param {Object} data
   *
   * @returns {Object}
   */
    transformQNAData(data) {
        const productID = get(data, 'skuData.id', 0);

        return {
            id: productID,
            imageUrl: get(data, 'skuData.imageUrl', ''),
            productUrl: get(data, 'skuData.productUri', ''),
            skuTitle: get(data, 'skuData.skuTitle', ''),
            price: get(data, 'skuData.pricing.regularPrice', 0),
            questionText: get(data, 'qna.text', ''),
            questionAuthor: get(data, 'qna.user', ''),
            answerText: get(data, 'qna.answers[0].text', ''),
            answerAuthor: get(data, 'qna.answers[0].user', ''),
            numberOfQuestions: get(data, 'qc', 0),
            numberOfAnswers: size(get(data, 'qna.answers', [])),
            productId: get(data, 'qna.catalogItems[0].sku', productID),
        };
    }


    transformAggregatedQuestions(results = [], list = []) {
        const qna = [];
        each(results, (result, index) => {
            const qaCollection = filter(result, o => size(o.answers) > 0);
            const qaCollectionCount = size(qaCollection);
            const questionsItem = get(qaCollection, '[0]', {});
            const questionText = get(questionsItem, 'text', '');
            const answerText = get(questionsItem, 'answers[0].text', '');
            const isValid = answerText && questionText;

            const formattedItem = this.transformQNAData({
                qna: questionsItem,
                skuData: get(list, `[${index}]`, {}),
                qc: qaCollectionCount,
            });

            if (isValid) {
                qna.push(formattedItem);
            }
        });

        return sortBy(qna, 'numberOfQuestions');
    }


    transformUser(row) {
        const defaultUser = 'A shopper';
        if (typeof row !== 'object') {
            return defaultUser;
        }

        const firstName = get(row, 'user.firstName', '');
        const lastName = get(row, 'user.lastName', '');
        const lastNameInitial = `${lastName.charAt(0)}${lastName && '.'}`;
        const userFormatted = firstName && lastName ? `${firstName} ${lastNameInitial}` : '';
        const user = get(row, 'user.nickName', '')
      || userFormatted || defaultUser;

        return user;
    }

    /**
   * Transform answers JSON structure
   *
   * @param {Object} data
   *
   * @returns {Object}
   */
    transformQA(data) {
        return {
            id: get(data, 'skuData', 0),
            questionText: get(data, 'qna.text', ''),
            questionAuthor: get(data, 'qna.user', ''),
            answerText: get(data, 'qna.answers[0].text', ''),
            answerAuthor: get(data, 'qna.answers[0].user', ''),
            numberOfQuestions: get(data, 'qc', 0),
            numberOfAnswers: size(get(data, 'qna.answers', [])),
            productId: get(data, 'qna.catalogItems[0].sku', get(data, 'skuData', 0)),
        };
    }


    transformQALazyload(results, pid) {
        const questionAnswers = [];
        each(results, (result, index) => {
            const qaCollection = filter(result, o => size(o.answers) > 0);
            const qaCollectionCount = size(qaCollection);
            const questionsItem = get(qaCollection, '[0]', {});
            const questionText = get(questionsItem, 'text', '');
            const answerText = get(questionsItem, 'answers[0].text', '');
            const isValid = answerText && questionText;
            const formattedItem = this.transformQA({
                qna: questionsItem,
                skuData: get(pid, `[${index}]`, {}),
                qc: qaCollectionCount,
            });

            if (isValid) {
                questionAnswers.push(formattedItem);
            }
        });

        return sortBy(questionAnswers, 'numberOfQuestions');
    }
}
