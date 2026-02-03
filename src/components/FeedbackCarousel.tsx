import React, { useState, useEffect } from 'react';

interface Feedback {
    feedbackId: number;
    userId: number;
    issueId: number;
    rating: number;
    comment: string;
    userName?: string; // Added for display
}

interface Props {
    feedbacks: Feedback[];
}

const FeedbackCarousel: React.FC<Props> = ({ feedbacks }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => {
        if (feedbacks.length <= 1) return;

        const timer = setInterval(() => {
            handleNext();
        }, 6000);

        return () => clearInterval(timer);
    }, [feedbacks, currentIndex]);

    const handleNext = () => {
        setIsTransitioning(true);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % feedbacks.length);
            setIsTransitioning(false);
        }, 500);
    };

    if (!feedbacks || feedbacks.length === 0) {
        return null;
    }

    const current = feedbacks[currentIndex];

    return (
        <div className="glass-panel" style={{
            padding: '4rem 2rem',
            position: 'relative',
            maxWidth: '800px',
            margin: '0 auto',
            textAlign: 'center',
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.02)',
            minHeight: '300px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            transition: 'var(--transition)'
        }}>
            {/* Quote Icon Background */}
            <div style={{
                position: 'absolute',
                top: '-20px',
                left: '20px',
                fontSize: '12rem',
                opacity: 0.05,
                color: 'var(--secondary)',
                fontWeight: 900,
                pointerEvents: 'none'
            }}>"</div>

            <div style={{
                transition: 'opacity 0.5s ease, transform 0.5s ease',
                opacity: isTransitioning ? 0 : 1,
                transform: isTransitioning ? 'translateY(10px)' : 'translateY(0)'
            }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--secondary)', letterSpacing: '0.2em' }}>
                    {'★'.repeat(current.rating)}
                    <span style={{ opacity: 0.3 }}>{'★'.repeat(5 - current.rating)}</span>
                </div>

                <p style={{
                    fontSize: '1.6rem',
                    lineHeight: 1.6,
                    color: 'var(--text-main)',
                    marginBottom: '2rem',
                    fontWeight: 500,
                    fontStyle: 'italic'
                }}>
                    "{current.comment}"
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.9rem'
                    }}>
                        {current.userName?.charAt(0) || 'U'}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--text-dim)' }}>
                        {current.userName || `User #${current.userId}`}
                    </span>
                </div>
            </div>

            {/* Navigation Dots */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '3rem', justifyContent: 'center' }}>
                {feedbacks.map((_, idx) => (
                    <div
                        key={idx}
                        onClick={() => {
                            if (idx !== currentIndex) {
                                setIsTransitioning(true);
                                setTimeout(() => {
                                    setCurrentIndex(idx);
                                    setIsTransitioning(false);
                                }, 300);
                            }
                        }}
                        style={{
                            width: idx === currentIndex ? '30px' : '10px',
                            height: '10px',
                            borderRadius: '5px',
                            background: idx === currentIndex ? 'var(--secondary)' : 'rgba(255, 255, 255, 0.2)',
                            cursor: 'pointer',
                            transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)'
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default FeedbackCarousel;
