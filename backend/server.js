const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory cache for insights
let lastInsights = {
    topInsight: "No data analyzed yet.",
    emergingTopics: [],
    noiseDistribution: { highSignal: 0, medium: 0, noise: 0 }
};

// Simple stopword list for English
const stopWords = new Set(["the", "and", "a", "to", "of", "in", "i", "is", "that", "it", "on", "you", "this", "for", "but", "with", "are", "have", "be", "at", "or", "as", "was", "so", "if", "out", "not", "how", "what", "can", "an", "from", "about", "your"]);

// Helper: Calculate Jaccard-like similarity for titles
const getTitleSimilarity = (title1, title2) => {
    const words1 = new Set(title1.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => !stopWords.has(w) && w.length > 2));
    const words2 = new Set(title2.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => !stopWords.has(w) && w.length > 2));
    
    if (words1.size === 0 || words2.size === 0) return 0;

    let intersection = 0;
    for (let w of words1) {
        if (words2.has(w)) intersection++;
    }
    const union = words1.size + words2.size - intersection;
    return intersection / union;
};

// Helper: Time-to-consume classification
const getTimeToConsume = (readingTime) => {
    if (readingTime < 3) return 'Quick Read';
    if (readingTime <= 7) return 'Medium Read';
    return 'Deep Read';
};

// Helper function to calculate score based on implementation plan
const calculateScore = (article, topic, interest, isRepeated) => {
    let relevance = 0;
    let freshness = 0;
    let uniqueness = 0;

    // 1. Relevance
    const titleLower = article.title.toLowerCase();
    const descLower = (article.description || '').toLowerCase();
    const topicLower = topic.toLowerCase();
    
    if (titleLower.includes(topicLower)) relevance += 40;
    else if (descLower.includes(topicLower)) relevance += 20;

    // Personalization Boost
    if (interest) {
        const interestLower = interest.toLowerCase();
        if (titleLower.includes(interestLower) || descLower.includes(interestLower)) {
            relevance += 15; // Boost relevance if interest matches
        }
    }

    // 2. Freshness (Max 30 points)
    const publishedDate = new Date(article.published_at);
    const now = new Date();
    const daysOld = (now - publishedDate) / (1000 * 60 * 60 * 24);

    if (daysOld <= 7) freshness += 30; // within a week
    else if (daysOld <= 30) freshness += 20; // within a month
    else if (daysOld <= 180) freshness += 10; // within 6 months

    // 3. Uniqueness & Engagement
    let engagementPoints = 0;
    if (article.public_reactions_count > 50) engagementPoints += 20;
    else if (article.public_reactions_count > 10) engagementPoints += 10;

    if (article.reading_time_minutes >= 3 && article.reading_time_minutes <= 15) {
        engagementPoints += 10;
    }

    if (article.tag_list && article.tag_list.length >= 3) {
        engagementPoints += 5;
    }

    uniqueness = engagementPoints;

    // Redundancy Penalty
    if (isRepeated) {
        uniqueness = Math.max(0, uniqueness - 25); // Heavy penalty for redundant content
    }

    const totalScore = Math.min(relevance + freshness + uniqueness, 100);

    return {
        total: totalScore,
        breakdown: { relevance, freshness, uniqueness }
    };
};

app.get('/api/content', async (req, res) => {
    try {
        const topic = req.query.topic || 'javascript';
        const interest = req.query.interest || '';
        
        const tag = topic.toLowerCase().replace(/[^a-z0-9]/g, '');

        const response = await axios.get(`https://dev.to/api/articles`, {
            params: { tag: tag, per_page: 60 }
        });

        const rawArticles = response.data;

        // 1. Strict Deduplication (identical URL)
        const seenUrls = new Set();
        const deduplicated = [];
        
        for (const article of rawArticles) {
            if (!seenUrls.has(article.url)) {
                seenUrls.add(article.url);
                deduplicated.push(article);
            }
        }

        // 2. Quality Filter
        const highQuality = deduplicated.filter(article => {
            if (!article.description || article.description.trim().length < 20) return false;
            if (article.reading_time_minutes < 1) return false;
            return true;
        });

        // 3. Redundancy/Echo Detection
        const processedContent = [];
        const acceptedTitles = [];
        
        for (const article of highQuality) {
            let isRepeated = false;
            for (const prevTitle of acceptedTitles) {
                if (getTitleSimilarity(article.title, prevTitle) > 0.4) {
                    isRepeated = true;
                    break;
                }
            }
            acceptedTitles.push(article.title);

            const scoreObj = calculateScore(article, topic, interest, isRepeated);
            
            let category = 'Noise';
            if (scoreObj.total >= 75) category = 'High Signal';
            else if (scoreObj.total >= 40) category = 'Medium';

            processedContent.push({
                id: article.id,
                title: article.title,
                summary: article.description,
                url: article.url,
                score: scoreObj.total,
                scoreBreakdown: scoreObj.breakdown,
                category: category,
                published_at: article.published_at,
                author: article.user.name,
                reactions: article.public_reactions_count,
                readingTime: article.reading_time_minutes,
                timeToConsume: getTimeToConsume(article.reading_time_minutes),
                isRepeated: isRepeated
            });
        }

        // Sort by score descending
        processedContent.sort((a, b) => b.score - a.score);

        // 4. Extrapolate Insights Engine
        let highCount = 0, medCount = 0, noiseCount = 0;
        const wordFrequencies = {};

        processedContent.forEach(item => {
            if (item.category === 'High Signal') {
                highCount++;
                const words = (item.title + ' ' + item.summary).toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ');
                words.forEach(w => {
                    if (w.length > 3 && !stopWords.has(w) && w !== tag && (!interest || w !== interest.toLowerCase())) {
                        wordFrequencies[w] = (wordFrequencies[w] || 0) + 1;
                    }
                });
            } else if (item.category === 'Medium') {
                medCount++;
            } else {
                noiseCount++;
            }
        });

        const totalItems = processedContent.length;
        const noiseDistribution = {
            highSignal: totalItems ? Math.round((highCount / totalItems) * 100) : 0,
            medium: totalItems ? Math.round((medCount / totalItems) * 100) : 0,
            noise: totalItems ? Math.round((noiseCount / totalItems) * 100) : 0
        };

        const sortedWords = Object.entries(wordFrequencies).sort((a, b) => b[1] - a[1]);
        const emergingTopics = sortedWords.slice(0, 5).map(e => e[0]);
        
        let topInsight = "Not enough high-signal data to form a consensus.";
        if (emergingTopics.length > 0) {
            topInsight = `The data indicates a strong trend around '${emergingTopics[0]}', suggesting it as a central focus within recent deep dives.`;
        }

        // Store internally for /insights
        lastInsights = {
            topInsight,
            emergingTopics,
            noiseDistribution
        };

        res.json({
            topic: topic,
            interest: interest,
            total_results: processedContent.length,
            results: processedContent,
            insights: lastInsights
        });

    } catch (error) {
        console.error('Error fetching content:', error.message);
        res.status(500).json({ error: 'Failed to fetch content' });
    }
});

// GET /insights endpoint
app.get('/api/insights', (req, res) => {
    res.json(lastInsights);
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
