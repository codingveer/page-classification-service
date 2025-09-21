import tap from 'tap';
import Videos from '../../../utils/shared/Videos';

// Mock the VideoTransformer
const mockVideoTransformer = {
    getCommon: (channel: string) => ({
        channel,
        type: 'common',
        videos: []
    }),
    getVideoBySku: (channel: string, sku: string) => ({
        channel,
        sku,
        type: 'sku',
        videos: [{
            id: `video-${sku}-${channel}`,
            title: `Video for ${sku}`,
            url: `https://example.com/video-${sku}-${channel}.mp4`
        }]
    }),
    getCategoryVideo: (channel: string, catId: string) => ({
        channel,
        catId,
        type: 'category',
        videos: []
    })
};

export async function videosServiceUnitTests() {
    tap.test('Videos Service Unit Tests', async (t) => {
        // Mock environment variable
        const originalChannels = process.env.CHANNELS;
        process.env.CHANNELS = '85740635|85740636';

        t.teardown(() => {
            process.env.CHANNELS = originalChannels;
        });

        // Create testable Videos class with mocked transformer
        class TestableVideos extends Videos {
            constructor() {
                super();
                this.videoTransformer = mockVideoTransformer as any;
            }
        }

        const videosService = new TestableVideos();

        t.test('getCommon', async (st) => {
            const result = await videosService.getCommon() as any[];

            st.ok(Array.isArray(result), 'Should return an array');
            st.equal(result.length, 2, 'Should return results for all channels');
            st.equal(result[0].channel, '85740635', 'Should use first channel');
            st.equal(result[1].channel, '85740636', 'Should use second channel');
            st.equal(result[0].type, 'common', 'Should have correct type');
        });

        t.test('getVideoBySku', async (st) => {
            const result = await videosService.getVideoBySku('TEST123') as any[];

            st.ok(Array.isArray(result), 'Should return an array');
            st.equal(result.length, 2, 'Should return results for all channels');
            st.equal(result[0].sku, 'TEST123', 'Should pass SKU to transformer');
            st.equal(result[0].channel, '85740635', 'Should use first channel');
            st.equal(result[1].channel, '85740636', 'Should use second channel');
            st.ok(result[0].videos.length > 0, 'Should contain video data');
            st.equal(result[0].videos[0].id, 'video-TEST123-85740635', 'Should have correct video ID');
        });

        t.test('getCategoryVideo', async (st) => {
            const result = await videosService.getCategoryVideo('CAT123') as any[];

            st.ok(Array.isArray(result), 'Should return an array');
            st.equal(result.length, 2, 'Should return results for all channels');
            st.equal(result[0].catId, 'CAT123', 'Should pass category ID to transformer');
            st.equal(result[0].channel, '85740635', 'Should use first channel');
            st.equal(result[1].channel, '85740636', 'Should use second channel');
            st.equal(result[0].type, 'category', 'Should have correct type');
        });

        t.test('error handling with missing CHANNELS env var', async (st) => {
            const originalChannels = process.env.CHANNELS;
            delete process.env.CHANNELS;

            try {
                const errorVideosService = new TestableVideos();
                await errorVideosService.getCommon();
                st.fail('Should throw error when CHANNELS is undefined');
            } catch (error) {
                st.ok(error, 'Should throw error when CHANNELS is undefined');
            } finally {
                process.env.CHANNELS = originalChannels;
            }
        });
    });
}