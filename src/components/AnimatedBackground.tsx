import React from 'react';

const AnimatedBackground: React.FC = () => {
    return (
        <div className="animated-bg">
            <div className="blob" style={{ top: '10%', left: '10%', width: '600px', height: '600px', animationDelay: '0s' }}></div>
            <div className="blob" style={{ bottom: '10%', right: '10%', width: '500px', height: '500px', background: 'linear-gradient(135deg, var(--secondary), #3B82F6)', animationDelay: '-5s' }}></div>
            <div className="blob" style={{ top: '40%', left: '50%', width: '400px', height: '400px', background: 'linear-gradient(135deg, #FFD166, var(--primary))', animationDelay: '-10s', opacity: 0.1 }}></div>
        </div>
    );
};

export default AnimatedBackground;
