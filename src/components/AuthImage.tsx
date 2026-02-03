import { useState, useEffect } from 'react';
import api from '../services/api';

interface AuthImageProps {
    src: string; // Relative path, e.g., '/images/1'
    alt: string;
    style?: React.CSSProperties;
    className?: string;
}

const AuthImage = ({ src, alt, style, className }: AuthImageProps) => {
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const fetchImage = async () => {
            try {
                const response = await api.get(src, { responseType: 'blob' });
                if (isMounted) {
                    const objectUrl = URL.createObjectURL(response.data);
                    setImageSrc(objectUrl);
                    setLoading(false);
                }
            } catch (err) {
                console.error(`Error loading image ${src}`, err);
                if (isMounted) {
                    setError(true);
                    setLoading(false);
                }
            }
        };

        fetchImage();

        return () => {
            isMounted = false;
            // Clean up object URL when component unmounts or src changes
            if (imageSrc) {
                URL.revokeObjectURL(imageSrc);
            }
        };
    }, [src]);

    if (loading) {
        return <div style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#eee', color: '#888' }}>Loading...</div>;
    }

    if (error || !imageSrc) {
        return <div style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8d7da', color: '#721c24' }}>Error</div>;
    }

    return <img src={imageSrc} alt={alt} style={style} className={className} />;
};

export default AuthImage;
