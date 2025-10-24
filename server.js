require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const app = express();
const cors = require('cors');
const PORT = process.env.PORT || 3002;
const axios = require('axios');
const bodyParser = require('body-parser');
const FormData = require('form-data');

app.use(cors());
app.use(bodyParser.json());

URL_IMPACT_ANALYSIS_BE = "http://150.239.48.91:8443"
URL_IAM = process.env.URL_IAM;
URL_DEVICE_DETAIL_BE = process.env.URL_DEVICE_DETAIL_BE;
URL_DEVICE_TABLE_BE = process.env.URL_DEVICE_TABLE_BE;
IAM_APIKEY = process.env.IAM_APIKEY;
ITOPS_ASSISTANT_ID = process.env.ITOPS_ASSISTANT_ID;
ITOPS_SERVICE_INSTANCE_ID = process.env.REACT_APP_WA_ITOPS_SERVICE_INSTANCE_ID;
URL_ITOPS_ASSISTANT = process.env.URL_ITOPS_ASSISTANT;
ITOPS_ASSISTANT_ENV_ID = process.env.ENVIRONMENT_ID_DRAFT;


// Create a route to respond with "Hello, World!"
app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'src/assets/uploads/'); // Directory where files will be stored
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.originalname);
  }
});

// Initialize upload middleware
const upload = multer({ storage: storage });

// Create an upload endpoint
app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  var response = {
    fileName: req.file.filename,
    localFilePath: '/uploads/' + req.file.filename
  }

  res.status(200).json(response);
});

app.post('/upload-external', async (req, res) => {
  console.log("UPLOAD EXTERNAL CALLED")
  const directoryPath = path.join(__dirname, 'src', 'assets', 'uploads');
  var document = req.body.documentList[0];
  console.log(document)

  fs.readdir(directoryPath, (err, files) => {
    if (err) {
      console.error('Error reading directory:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }

    // documentNameList.forEach((name) => {
    // files.forEach((file) => {
    //   console.log(file)
    //   if (document.name === file) {
    //     console.log("found")
    try {
      const filePath = path.join(directoryPath, document.name);
      console.log(filePath)
      const form = new FormData();
      form.append('file', fs.createReadStream(filePath), {
        filename: document.name,
        // contentType: 'application/pdf', 
      });

      axios.post(`${URL_IMPACT_ANALYSIS_BE}/upload_ext_regulations/`, form, {
        headers: {
          'accept': 'application/json',
          ...form.getHeaders(),
        },
        timeout: 3600000,
      })
        .then(response => {
          console.log(`${document.name} uploaded successfully:`, response.data);
          res.status(200).json(response.data)
        })
        .catch(error => {
          console.error(`Error uploading ${document.name}:`, error);
          res.status(500)
        });
    } catch (error) {
      console.log(error)
      res.status(500)
    }

    //   }
    // });
    // });
  });
})

app.post('/upload-internal', async (req, res) => {
  console.log("UPLOAD INTERNAL CALLED")
  const directoryPath = path.join(__dirname, 'src', 'assets', 'uploads');
  var document = req.body.documentList[0];
  console.log(document)

  fs.readdir(directoryPath, (err, files) => {
    if (err) {
      console.error('Error reading directory:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
    // documentNameList.forEach((name) => {
    try {
      const filePath = path.join(directoryPath, document.name);
      console.log(filePath)
      const form = new FormData();
      form.append('file', fs.createReadStream(filePath), {
        filename: document.name,
        // contentType: 'application/pdf', 
      });

      axios.post(`${URL_IMPACT_ANALYSIS_BE}/upload_int_regulations/`, form, {
        headers: {
          'accept': 'application/json',
          ...form.getHeaders(),
        },
        timeout: 3600000,
      })
        .then(response => {
          console.log(`${document.name} uploaded successfully:`, response.data);
          res.status(200).json(response.data)
        })
        .catch(error => {
          console.error(`Error uploading ${document.name}:`, error);
          res.status(500)
        });
    } catch (error) {
      console.log(error)
      res.status(500)
    }

    // });
  });
})

app.get('/retrieve/:doc_type', async (req, res) => {
  try {
    const response = await axios.get(`${URL_IMPACT_ANALYSIS_BE}/retrieve_documents/${req.params.doc_type}`);

    res.status(200).json(response.data);
  } catch (error) {
    // Handle errors
    console.error(error);
    res.status(500).json({ message: 'Error retrieving data from external API' });
  }
});

app.get('/list/external', async (req, res) => {
  try {
    const response = await axios.get(`${URL_IMPACT_ANALYSIS_BE}/retrieve_documents/external`);
    var data = response.data.result;
    var docListName = [...new Set(data.map(item => item.NAME))];

    var result = {
      "message": "Success",
      "data": docListName
    }

    res.status(200).json(result);
  } catch (error) {
    console.error(error.data);
    res.status(500).json({ message: 'Error retrieving data from external API' });
  }
});

app.get('/list/internal', async (req, res) => {
  try {
    const response = await axios.get(`${URL_IMPACT_ANALYSIS_BE}/retrieve_documents/internal`);
    var data = response.data.result;
    var docListName = [...new Set(data.map(item => item.NAME))];

    var result = {
      "message": "Success",
      "data": docListName
    }

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving data from external API' });
  }
});

app.get('/external/overview', async (req, res) => {
  try {
    const response = await axios.get(`${URL_IMPACT_ANALYSIS_BE}/retrieve_documents/external`);
    var data = response.data.result;

    res.status(200).json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving data from external API' });
  }
})

app.get('/internal/overview', async (req, res) => {
  try {
    const response = await axios.get(`${URL_IMPACT_ANALYSIS_BE}/retrieve_documents/internal`);
    var data = response.data.result;

    res.status(200).json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving data from external API' });
  }
})

app.post('/impact-analysis', async (req, res) => {
  const params = {
    doc_name1: req.body.doc_name1,
    doc_type1: req.body.doc_type1
  };

  axios.post(`${URL_IMPACT_ANALYSIS_BE}/perform_impact_analysis/?`, null, {
    params: params,
    timeout: 3600000,
  })
    .then(response => {
      console.log('Response:', response.data.result);
      res.status(200).json(response.data.result)
    })
    .catch(error => {
      console.error('Error:', error);
      console.error('Error:', error.message);
      res.status(400);
    });
})

// const fetchTokenMiddleware = async (req, res, next) => {
//   try {
//     const response = await axios.post(
//       URL_IAM,
//       new URLSearchParams({
//         grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
//         apikey: IAM_APIKEY
//       }),
//       {
//         headers: {
//           'Content-Type': 'application/x-www-form-urlencoded',
//           'Accept': 'application/json'
//         }
//       }
//     );

//     req.token = response.data.access_token;
//     next();
//   } catch (error) {
//     console.error('Error fetching token:', error);
//     res.status(500).json({ message: 'Unable to fetch token' });
//   }
// };

const fetchTokenMiddleware = async (req, res, next) => {
  try {
    const response = await axios.post(
      process.env.URL_IAM,
      new URLSearchParams({
        grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
        apikey: process.env.IAM_APIKEY
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      }
    );

    req.token = response.data.access_token;
    // console.log('Access Token:', req.token);
    next();
  } catch (error) {
    console.error('Error fetching token:', error);
    res.status(500).json({ message: 'Unable to fetch token' });
  }
};

app.get('/devices-table', fetchTokenMiddleware, async (req, res) => {
  const type = req.query.type;
  try {
    const payload = {
      input_data: [
        {
          fields: ["status"],
          values: [[type]],
        },
      ],
    };

    const response = await axios.post(URL_DEVICE_TABLE_BE, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${req.token}`,
      },
    });

    // Log the full response data
    console.log('\nFull response data:', JSON.stringify(response.data, null, 2), '\n');

    // Return the full response data
    res.status(response.status).json(response.data);

  } catch (error) {
    console.error('Error occurred:', error.message);
    res.status(error.response?.status || 500).json({
      message: 'Error occurred while processing the request',
      error: error.response?.data || error.message,
    });
  }
});


app.get('/device-detail', fetchTokenMiddleware, async (req, res) => {
  const device_name = req.query.device_name;
  
  // Check for the required query parameter
  if (!device_name) {
    return res.status(400).json({ message: 'Missing required query parameter: device_name' });
  }

  try {
    // Prepare the payload for the request
    const payload = {
      input_data: [
        {
          fields: ["server_name"],
          values: [[device_name]], 
        },
      ],
    };

    // Send request to the backend service
    const response = await axios.post(URL_DEVICE_DETAIL_BE, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${req.token}`,
      },
    });

    // Extract and handle the response data carefully
    const predictionValues = response.data?.predictions?.[0]?.values?.[0];

    // Check if predictionValues is an object or a JSON string
    const data = typeof predictionValues === 'string' ? JSON.parse(predictionValues) : predictionValues;

    // Safely update nodeDataArray if it exists
    if (data?.nodeDataArray) {
      data.nodeDataArray.forEach((item) => {
        item.is_active = item.details.is_active === "Active";
      });
    }

    // Send the processed data back as a response
    res.status(response.status).json(data);

  } catch (error) {
    // Enhanced error logging for debugging
    console.error("Error fetching data:", error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      message: 'Error occurred while processing the request',
      error: error.response?.data || error.message,
    });
  }
});

app.post('/send-assistant-message', async (req, res) => {
  const { session_id, text } = req.body;

  const data = {
    'input': {
      'text': text,
      "options": {
        "return_context": true
      }
    },
  };

  try {
    const response = await axios.post(
      `${URL_ITOPS_ASSISTANT}/${ITOPS_SERVICE_INSTANCE_ID}/v2/assistants/${ITOPS_ASSISTANT_ENV_ID}/message?version=2024-08-25`,
      data,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        auth: {
          username: 'apikey',
          password: IAM_APIKEY
        }
      }
    );

    res.status(200).json(response.data)
  } catch (error) {
    console.log(error)
    console.error('Error sending request:', error.message);
    res.status(500).json({ error: 'Failed to send message', details: error.message });
  }
});

async function postMessageToAssistant() {
  try {
    const response = await axios.post(
      `${URL_ITOPS_ASSISTANT}/${ITOPS_SERVICE_INSTANCE_ID}/v2/assistants/${ITOPS_ASSISTANT_ENV_ID}/sessions/${session_id}/message?version=2024-08-25`,
      data,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        auth: {
          username: 'apikey',
          password: IAM_APIKEY
        }
      }
    );

    return response.data; // Adjust this based on the token structure in the response
  } catch (error) {
    console.error('Error fetching token:', error);
    throw new Error('Unable to fetch token');
  }
}

async function createSession() {
  try {
    const response = await axios.post(
      `${URL_ITOPS_ASSISTANT}/${ITOPS_SERVICE_INSTANCE_ID}/v2/assistants/${ITOPS_ASSISTANT_ENV_ID}/sessions?version=2023-06-15`,
      data,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        auth: {
          username: 'apikey',
          password: IAM_APIKEY
        }
      }
    );

    return response.data; // Adjust this based on the token structure in the response
  } catch (error) {
    console.error('Error fetching token:', error);
    throw new Error('Unable to fetch token');
  }
}