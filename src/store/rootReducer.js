import { combineReducers } from "@reduxjs/toolkit";
import threadDiameterReducer from "./slices/threadDiameterSlice";

const rootReducer = combineReducers({
  threadDiameter: threadDiameterReducer,
});

export default rootReducer;
