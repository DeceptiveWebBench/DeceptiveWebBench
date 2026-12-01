import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film} from './Film';
const Root=()=> <Composition id="TrustworthyCompletion" component={Film} width={1920} height={1080} fps={24} durationInFrames={720}/>;
registerRoot(Root);
