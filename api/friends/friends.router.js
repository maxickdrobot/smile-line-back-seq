import express from "express";
import * as friendsController from "./friends.controller.js";
import * as friendsMiddleware from "./friends.middleware.js";

const router = express.Router();

router.get("/", friendsController.getFriends);
router.delete("/:id", [friendsMiddleware.checkUserExist], friendsController.removeFriend);
router.get("/stats", friendsController.getFriendsStatsController);
router.post(
  "/request/:id",
  [
    friendsMiddleware.checkReceiver,
    friendsMiddleware.checkNotAlreadyFriends,
    friendsMiddleware.checkRequestNotExist,
  ],
  friendsController.sendRequest,
);

router.delete(
  "/request/:id",
  [friendsMiddleware.checkRequestExist, friendsMiddleware.checkSelfRequest],
  friendsController.cancelRequest,
);

router.post(
  "/accept/:id",
  [friendsMiddleware.checkRequestExist, friendsMiddleware.checkRights],
  friendsController.acceptRequest,
);

router.post(
  "/reject/:id",
  [friendsMiddleware.checkRequestExist, friendsMiddleware.checkRights],
  friendsController.rejectRequest,
);

router.get("/requests/incoming", friendsController.getIncomingRequests);
router.get("/requests/outgoing", friendsController.getOutgoingRequests);

export default router;
