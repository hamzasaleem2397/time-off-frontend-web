import type { Preview } from "@storybook/react";
import { initialize, mswLoader } from "msw-storybook-addon";
import React from 'react';
import Providers from '../src/app/providers';
import { ToastContainer } from '../src/components/ToastContainer';
import '../src/app/globals.css';

// Initialize MSW
initialize();

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  loaders: [mswLoader],
  decorators: [
    (Story) => (
      <Providers>
        <div className="min-h-screen bg-background text-foreground p-8">
          <Story />
          <ToastContainer />
        </div>
      </Providers>
    )
  ]
};

export default preview;