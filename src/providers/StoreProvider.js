"use client";

import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { makeStore, persistedReducer } from "@/store";

const StoreProvider = ({ children }) => {
  const storeRef = useRef(null);
  const persistorRef = useRef(null);
  const lastReducerRef = useRef(persistedReducer);

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    if (!persistorRef.current) {
      persistorRef.current = persistStore(storeRef.current);
    }
  }, []);

  useEffect(() => {
    if (storeRef.current && lastReducerRef.current !== persistedReducer) {
      storeRef.current.replaceReducer(persistedReducer);
      lastReducerRef.current = persistedReducer;
    }
  });

  return <Provider store={storeRef.current}>{children}</Provider>;
};

export default StoreProvider;
