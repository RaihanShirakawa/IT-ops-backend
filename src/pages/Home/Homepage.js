import '../../../src/App.css';
import React, { useEffect, useState, useLayoutEffect } from 'react';
import '../../fonts.css';
import { ReactComponent as Hamburger } from '../../assets/hamburger.svg';
import Modal from '../../components/ImpactAnalysis/Modal';
import Cookie from 'js-cookie';
import { carouselUserDefinedResponseHandler } from '../../carouselResponse';

var SESSION_ID;
function Homepage() {
    const [isModalVisible, setModalVisible] = useState(false);
    const [watsonXIntegrationId, setWatsonxIntegrationId] = useState(() => {
        // Get the initial IntegrationId from cookies, if available
        return Cookie.get('watsonxIntegrationId') || "5cf1f7ff-56c9-44f3-9acf-e3d6dc844535";
    })
    const [loading, setLoading] = useState(false);

    const openModal = () => setModalVisible(true);
    const closeModal = () => setModalVisible(false);

    const changeAssistantLanguage = (integrationID) => {
        Cookie.set('watsonxIntegrationId', integrationID);
        setWatsonxIntegrationId(integrationID);
        window.location.reload();
    }

    useEffect(() => {
        let isMounted = true;
        console.log("isMounted " + isMounted)
        const scriptElement = document.createElement('script');

        if (isMounted) {
            
            window.watsonAssistantChatOptions = {
                integrationID: watsonXIntegrationId,
                region: "us-south",
                serviceInstanceID: "8d7c3eef-1178-4877-a824-4ef6568a8a67",
                showRestartButton: true,
                onLoad: webChatOnLoad
            };

            scriptElement.src = `https://web-chat.global.assistant.watson.appdomain.cloud/versions/${window.watsonAssistantChatOptions.clientVersion || 'latest'}/WatsonAssistantChatEntry.js`;
            scriptElement.async = true;
            document.head.appendChild(scriptElement);
        }

        return () => {
            isMounted = false;
            document.head.removeChild(scriptElement);
        };
    }, [watsonXIntegrationId]);

    return (
        <div className="background-image">
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', paddingRight: '1rem', marginRight: '2rem' }}>
                <Hamburger
                    onClick={openModal}
                    style={{ cursor: 'pointer' }}
                />
            </div>
            <Modal isVisible={isModalVisible} onClose={closeModal} onLanguageChange={changeAssistantLanguage} />
        </div>
    );
}

async function webChatOnLoad(instance) {
    instance.on({
        type: 'userDefinedResponse',
        handler: (event, instance) => {
            // The "user_defined_type" property is just an example; it is not required. You can use any other property or
            // condition you want here. This makes it easier to handle different response types if you have more than
            // one user defined response type.
            console.log(event.data.message)
            if (event.data.message.user_defined && event.data.message.user_defined.user_defined_type === 'carousel') {
                carouselUserDefinedResponseHandler(event, instance);
            }
        },
    });

    instance.on({ type: 'receive', handler: receiveHandler });
    await instance.render();
}

function takeLocation(data, instance) {
    console.log(data.coords.latitude)
    console.log(data.coords.longitude)
    instance.send({
        input: {
            text: "Ok I've Shared my Location"
        },
        context: {
            "skills": {
                "actions skill": {
                    "skill_variables": {
                        "User_Latitude": data.coords.latitude,
                        "User_Longitude": data.coords.longitude,
                        "Text_to_take": "Ok I've Shared my Location"
                    },
                }
            }
        },
    });
}

/**
 * This is the callback that is called when the browser is unable to receive the user's location, including if the
 * user explicitly blocks the request. This will send a message to the assistant so it can respond with an
 * appropriate message.
 */
function getLocationError(error, instance) {
    let text = "The browser encountered an error sharing my location.";
    console.log(error)
    // See https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPositionError.
    if (error.code === 1) { // PERMISSION_DENIED
        text = "I don't want to share my location at this time.";
    } else if (error.code === 2) { // POSITION_UNAVAILABLE
        text = 'There was an error sharing my location.';
    } else if (error.code === 3) { // TIMEOUT
        text = 'The request to get your location timed out.';
    }
    instance.send({ input: { text } });
}

/**
 * This function is called whenever web chat receives a response from the assistant. It will look to see if the
 * response includes a "user_defined" value that indicates if the assistant is asking the user to share their
 * location.
 */
function receiveHandler(event, instance) {
    SESSION_ID = event.data.session_id;
    console.log("DATA FROM EVENT HANDLER")
    console.log(event.data)
    event.data.output?.generic?.forEach(item => {
        // If the response includes a "share_location" item, then ask the browser for the user's location.
        if (item.user_defined && item.user_defined.user_defined_type === 'share_location') {
            // See https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition for more info.
            navigator.geolocation.getCurrentPosition(
                data => takeLocation(data, instance),
                error => getLocationError(error, instance)
            );
        }
    });
}


export default Homepage;
