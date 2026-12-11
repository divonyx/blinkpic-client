import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from '../../config/api';

const PublicGallery = () => {
    const { id } = useParams();
    const [stream, setStream] = useState(null);
    const [capturing, setCapturing] = useState(false);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [facingMode, setFacingMode] = useState('user');
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const startCamera = async (currentFacingMode = facingMode) => {
        try {
            setError('');
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }

            const constraints = {
                video: {
                    facingMode: currentFacingMode
                }
            };
            const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setCapturing(true);
        } catch (err) {
            console.error(err);
            setError(`Camera access error: ${err.name} - ${err.message}`);
        }
    };

    const toggleCamera = () => {
        const nextMode = facingMode === 'user' ? 'environment' : 'user';
        setFacingMode(nextMode);
        startCamera(nextMode);
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setCapturing(false);
    };

    const captureFace = () => {
        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(async (blob) => {
            stopCamera();
            await searchFace(blob);
        }, 'image/jpeg');
    };

    const searchFace = async (blob) => {
        setLoading(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('selfie', blob, 'selfie.jpg');

            const res = await axios.post(`${BASE_URL}/api/gallery/${id}/face-search`, formData);
            if (res.data.success) {
                setPhotos(res.data.data);
                if (res.data.data.length === 0) {
                    setError('No photos found for your face in this event.');
                }
            } else {
                setError(res.data.message || 'Face search failed.');
            }
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.message || err.message || 'Error occurred during face search.';
            setError(`Face search failed: ${errMsg}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Event Gallery</h1>

            {photos.length === 0 && !loading && (
                <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 flex flex-col items-center">
                    <h2 className="text-xl font-semibold mb-4 text-center">Find Your Photos</h2>
                    <p className="text-gray-600 mb-6 text-center text-sm">
                        Take a quick selfie to instantly find all your photos from this event using AI face recognition.
                    </p>

                    {error && (
                        <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 w-full text-center text-sm">
                            {error}
                        </div>
                    )}

                    {!capturing ? (
                        <button
                            onClick={startCamera}
                            className="bg-blue-600 text-white font-medium py-3 px-6 rounded-full shadow-md hover:bg-blue-700 transition w-full"
                        >
                            Start Camera
                        </button>
                    ) : (
                        <div className="flex flex-col items-center w-full">
                            <div className="relative w-full overflow-hidden rounded-xl bg-black mb-4 aspect-[3/4]">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    className={`w-full h-full object-cover ${facingMode === 'user' ? 'transform -scale-x-100' : ''}`}
                                ></video>
                                <button
                                    onClick={toggleCamera}
                                    className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 text-xs font-semibold shadow-md backdrop-blur-sm cursor-pointer transition"
                                    title="Switch Camera"
                                >
                                    🔄 Switch Camera
                                </button>
                            </div>
                            <div className="flex flex-col gap-2 w-full">
                                <button
                                    onClick={captureFace}
                                    className="w-full bg-green-600 text-white font-medium py-3 px-4 rounded-xl hover:bg-green-700 transition"
                                >
                                    Capture & Search
                                </button>
                                <button
                                    onClick={stopCamera}
                                    className="w-full bg-gray-200 text-gray-700 font-medium py-3 px-4 rounded-xl hover:bg-gray-300 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                    <canvas ref={canvasRef} className="hidden"></canvas>
                </div>
            )}

            {loading && (
                <div className="flex flex-col items-center justify-center mt-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Scanning faces and finding matches...</p>
                </div>
            )}

            {photos.length > 0 && !loading && (
                <div className="w-full max-w-6xl mt-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-semibold text-gray-800">Your Photos ({photos.length})</h2>
                        <button
                            onClick={() => { setPhotos([]); setError(''); }}
                            className="text-blue-600 hover:underline text-sm font-medium"
                        >
                            Scan Another Face
                        </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {photos.map(photo => (
                            <div key={photo._id} className="relative group rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                                <img
                                    src={`${BASE_URL}${photo.photoUrl}`}
                                    alt="Event"
                                    className="w-full h-64 object-cover"
                                />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <a
                                        href={`${BASE_URL}${photo.photoUrl}`}
                                        download={photo.originalName || "photo.jpg"}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="bg-white text-gray-900 font-medium py-2 px-4 rounded-lg shadow-sm hover:bg-gray-100"
                                    >
                                        Download
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PublicGallery;