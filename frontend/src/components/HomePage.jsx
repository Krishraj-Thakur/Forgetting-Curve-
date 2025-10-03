import React from 'react';
import { Container, Grid, Box, Typography, Button, Card, CardContent, CardMedia } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const facts = [
  {
    title: 'Science-backed',
    text: 'Uses the SM-2 spaced repetition algorithm to schedule reviews and help you retain knowledge.',
    img: 'https://images.unsplash.com/photo-1517976487492-45b1a1d9f0c8?w=1200&q=60&auto=format&fit=crop'
  },
  {
    title: 'Visualize Progress',
    text: 'Plot forgetting curves for each topic so you can see how your recall improves over time.',
    img: 'https://images.unsplash.com/photo-1526378722348-7f6d7f9a5f2a?w=1200&q=60&auto=format&fit=crop'
  },
  {
    title: 'Personalize',
    text: 'Log how long you studied and self-rate recall quality — the schedule adapts to you.',
    img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&q=60&auto=format&fit=crop'
  }
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Grid container spacing={6} alignItems="center">
        {/* Hero */}
        <Grid item xs={12} md={6}>
          <Box>
            <Typography variant="h3" component="h1" gutterBottom>
              Ebbinghaus — Track your forgetting curve
            </Typography>

            <Typography variant="h6" color="text.secondary" paragraph>
              Turn your study into data. Create topics, log short study sessions, and watch the forgetting curve
              to know when to review. Built around spaced repetition so you remember more with less effort.
            </Typography>

            <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button variant="contained" size="large" onClick={() => navigate('/login')}>
                Log in
              </Button>
              <Button variant="outlined" size="large" onClick={() => navigate('/register')}>
                Register
              </Button>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
              Free • Local-first data • Exportable study history
            </Typography>
          </Box>
        </Grid>

        {/* Hero image */}
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              borderRadius: 2,
              overflow: 'hidden',
              boxShadow: 3,
              minHeight: 280,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnxbvUrGLPxRDcw1KgGtewwbvmQVMUalBlqg&s"
              alt="Studying and coffee"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Box>
        </Grid>

        {/* Facts / features */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            {facts.map((f) => (
              <Grid item xs={12} sm={6} md={4} key={f.title}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="img"
                    height="160"
                    image={f.img}
                    alt={f.title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      {f.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {f.text}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Footer / small callout */}
        <Grid item xs={12}>
          <Box sx={{ mt: 4, py: 3, textAlign: 'center', borderRadius: 1, bgcolor: 'background.paper', boxShadow: 1 }}>
            <Typography variant="subtitle1">
              Want to try quickly? Register and create a topic like <strong>"Linked Lists"</strong>, then add a study
              entry to see the curve.
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}
